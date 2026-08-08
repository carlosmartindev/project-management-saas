import Badge from "@/components/ui/Badge";
import type { Task, TaskStatus } from "@/types";

const statusConfig: Record<TaskStatus, { label: string; variant: "neutral" | "brand" | "success" }> = {
  todo: { label: "Por hacer", variant: "neutral" },
  in_progress: { label: "En progreso", variant: "brand" },
  done: { label: "Completada", variant: "success" },
};

interface Props {
  task: Task;
  disabled: boolean;
  onStatusChange: (status: TaskStatus) => void;
}

export default function TaskItem({ task, disabled, onStatusChange }: Props) {
  const config = statusConfig[task.status];

  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4" data-testid="task-item">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
        {task.description && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{task.description}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Badge variant={config.variant}>{config.label}</Badge>
        <select
          aria-label={`Cambiar estado de ${task.title}`}
          data-testid="task-status-select"
          value={task.status}
          disabled={disabled}
          onChange={(e) => onStatusChange(e.target.value as TaskStatus)}
          className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="todo">Por hacer</option>
          <option value="in_progress">En progreso</option>
          <option value="done">Completada</option>
        </select>
      </div>
    </div>
  );
}
