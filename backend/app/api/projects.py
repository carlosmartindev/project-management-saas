from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_active_subscription
from app.models.project import Project
from app.models.project_member import MemberRole, ProjectMember
from app.models.task import TaskStatus
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectMemberAdd, ProjectRead, ProjectUpdate

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])


def _project_progress(project: Project) -> float:
    if not project.tasks:
        return 0.0
    done = sum(1 for t in project.tasks if t.status == TaskStatus.DONE)
    return round((done / len(project.tasks)) * 100, 2)


def _to_read(project: Project) -> ProjectRead:
    data = ProjectRead.model_validate(project)
    data.progress = _project_progress(project)
    return data


def _get_project_or_404(project_id: int, db: Session) -> Project:
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    return project


def _assert_has_access(project: Project, user: User, db: Session) -> None:
    if project.owner_id == user.id:
        return
    is_member = (
        db.query(ProjectMember)
        .filter(ProjectMember.project_id == project.id, ProjectMember.user_id == user.id)
        .first()
    )
    if not is_member:
        raise HTTPException(status_code=403, detail="No tienes acceso a este proyecto")


@router.get("", response_model=list[ProjectRead])
def list_projects(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[ProjectRead]:
    """
    Modo lectura para TODOS los usuarios autenticados (con o sin suscripción):
    ven los proyectos de los que son dueños o colaboradores.
    """
    owned = db.query(Project).filter(Project.owner_id == user.id).all()
    member_ids = [
        m.project_id
        for m in db.query(ProjectMember).filter(ProjectMember.user_id == user.id).all()
    ]
    member_projects = (
        db.query(Project).filter(Project.id.in_(member_ids)).all() if member_ids else []
    )
    unique_projects = {p.id: p for p in owned + member_projects}.values()
    return [_to_read(p) for p in unique_projects]


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> ProjectRead:
    """Requiere suscripción ACTIVA (usuarios freemium no pueden crear proyectos)."""
    project = Project(name=payload.name, description=payload.description, owner_id=user.id)
    db.add(project)
    db.commit()
    db.refresh(project)

    db.add(ProjectMember(project_id=project.id, user_id=user.id, role=MemberRole.OWNER))
    db.commit()
    db.refresh(project)
    return _to_read(project)


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(
    project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> ProjectRead:
    project = _get_project_or_404(project_id, db)
    _assert_has_access(project, user, db)
    return _to_read(project)


@router.put("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> ProjectRead:
    project = _get_project_or_404(project_id, db)
    if project.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Solo el propietario puede editar el proyecto")

    if payload.name is not None:
        project.name = payload.name
    if payload.description is not None:
        project.description = payload.description
    db.commit()
    db.refresh(project)
    return _to_read(project)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> None:
    project = _get_project_or_404(project_id, db)
    if project.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Solo el propietario puede eliminar el proyecto")
    db.delete(project)
    db.commit()


@router.post("/{project_id}/members", response_model=ProjectRead)
def add_member(
    project_id: int,
    payload: ProjectMemberAdd,
    db: Session = Depends(get_db),
    user: User = Depends(require_active_subscription),
) -> ProjectRead:
    project = _get_project_or_404(project_id, db)
    if project.owner_id != user.id:
        raise HTTPException(
            status_code=403, detail="Solo el propietario puede agregar colaboradores"
        )

    target = db.query(User).filter(User.email == payload.user_email).first()
    if target is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    exists = (
        db.query(ProjectMember)
        .filter(ProjectMember.project_id == project_id, ProjectMember.user_id == target.id)
        .first()
    )
    if exists:
        raise HTTPException(status_code=400, detail="El usuario ya es colaborador de este proyecto")

    db.add(ProjectMember(project_id=project_id, user_id=target.id, role=MemberRole.COLLABORATOR))
    db.commit()
    db.refresh(project)
    return _to_read(project)
