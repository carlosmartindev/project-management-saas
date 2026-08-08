from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_active_subscription
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate
from app.services.ws_manager import manager

router = APIRouter(prefix="/api/v1/projects/{project_id}/tasks", tags=["tasks"])


def _get_project_and_check_access(project_id: int, user: User, db: Session) -> Project:
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    if project.owner_id != user.id:
        is_member = (
            db.query(ProjectMember)
            .filter(ProjectMember.project_id == project_id, ProjectMember.user_id == user.id)
            .first()
        )
        if not is_member:
            raise HTTPException(status_code=403, detail="No tienes acceso a este proyecto")
    return project


@router.get("", response_model=list[TaskRead])
def list_tasks(
    project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[Task]:
    _get_project_and_check_access(project_id, user, db)
    return db.query(Task).filter(Task.project_id == project_id).all()


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create_task(
    project_id: int,
    payload: TaskCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> Task:
    _get_project_and_check_access(project_id, user, db)
    task = Task(
        project_id=project_id,
        title=payload.title,
        description=payload.description,
        assignee_id=payload.assignee_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    await manager.broadcast(
        project_id, {"event": "task_created", "task_id": task.id, "title": task.title}
    )
    return task


@router.put("/{task_id}", response_model=TaskRead)
async def update_task(
    project_id: int,
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> Task:
    _get_project_and_check_access(project_id, user, db)
    task = db.get(Task, task_id)
    if task is None or task.project_id != project_id:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)

    await manager.broadcast(
        project_id,
        {"event": "task_updated", "task_id": task.id, "status": task.status.value},
    )
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    project_id: int,
    task_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> None:
    _get_project_and_check_access(project_id, user, db)
    task = db.get(Task, task_id)
    if task is None or task.project_id != project_id:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")

    db.delete(task)
    db.commit()

    await manager.broadcast(project_id, {"event": "task_deleted", "task_id": task_id})
