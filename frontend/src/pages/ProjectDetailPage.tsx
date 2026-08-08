import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ListTodo, Plus, UserPlus } from "lucide-react";
import * as projectService from "@/services/projectService";
import * as taskService from "@/services/taskService";
import type { Project, Task, TaskStatus } from "@/types";
import ProgressBar from "@/components/ui/ProgressBar";
import { SkeletonCard, SkeletonRow } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import LockedButton from "@/components/ui/LockedButton";
import TaskItem from "@/components/tasks/TaskItem";
import AddTaskModal from "@/components/tasks/AddTaskModal";
import AddMemberModal from "@/components/projects/AddMemberModal";
import { useSubscription } from "@/context/SubscriptionContext";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const navigate = useNavigate();
  const { isActive, loading: subscriptionLoading } = useSubscription();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  async function loadData() {
    const [projectData, tasksData] = await Promise.all([
      projectService.getProject(projectId),
      taskService.listTasks(projectId),
    ]);
    setProject(projectData);
    setTasks(tasksData);
  }

  useEffect(() => {
    setLoading(true);
    loadData().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // WebSocket: cualquier evento de tarea (creada/actualizada/eliminada) en
  // este proyecto -> refrescamos, así varios usuarios ven cambios en vivo.
  useEffect(() => {
    if (!projectId) return;
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protocol}://${window.location.host}/ws/projects/${projectId}`);
    wsRef.current = ws;
    ws.onmessage = () => {
      loadData();
    };
    return () => ws.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function handleStatusChange(taskId: number, status: TaskStatus) {
    const updated = await taskService.updateTask(projectId, taskId, { status });
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    const fresh = await projectService.getProject(projectId);
    setProject(fresh);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      </div>
    );
  }

  if (!project) {
    return <p className="text-sm text-slate-500">Proyecto no encontrado.</p>;
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a proyectos
      </button>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{project.name}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {project.description || "Sin descripción"}
            </p>
          </div>
          {subscriptionLoading ? (
            <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-200" />
          ) : isActive ? (
            <button
              onClick={() => setMemberModalOpen(true)}
              data-testid="add-member-button"
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <UserPlus className="h-4 w-4" />
              Agregar colaborador
            </button>
          ) : (
            <LockedButton testId="add-member-button" onUpgradeClick={() => navigate("/subscription")}>
              Agregar colaborador
            </LockedButton>
          )}
        </div>
        <div className="mt-5">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
            <span>Progreso general</span>
            <span className="font-medium text-slate-700">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Tareas</h2>
        {subscriptionLoading ? (
          <div className="h-8 w-32 animate-pulse rounded-lg bg-slate-200" />
        ) : isActive ? (
          <button
            onClick={() => setTaskModalOpen(true)}
            data-testid="create-task-button"
            className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Nueva tarea
          </button>
        ) : (
          <LockedButton testId="create-task-button" onUpgradeClick={() => navigate("/subscription")}>
            Nueva tarea
          </LockedButton>
        )}
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="Sin tareas todavía"
          description="Agrega la primera tarea para empezar a trackear el avance."
        />
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              disabled={!isActive}
              onStatusChange={(status) => handleStatusChange(task.id, status)}
            />
          ))}
        </div>
      )}

      <AddTaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        projectId={projectId}
        onCreated={(task) => {
          setTasks((prev) => [...prev, task]);
          setTaskModalOpen(false);
          projectService.getProject(projectId).then(setProject);
        }}
      />
      <AddMemberModal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        projectId={projectId}
        onAdded={() => setMemberModalOpen(false)}
      />
    </div>
  );
}
