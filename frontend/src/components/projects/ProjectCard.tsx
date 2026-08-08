import { Link } from "react-router-dom";
import type { Project } from "@/types";
import ProgressBar from "@/components/ui/ProgressBar";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.id}`}
      data-testid="project-card"
      className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-md"
    >
      <h3 className="truncate font-semibold text-slate-900">{project.name}</h3>
      <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
        {project.description || "Sin descripción"}
      </p>
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
          <span>Progreso</span>
          <span className="font-medium text-slate-700">{project.progress}%</span>
        </div>
        <ProgressBar value={project.progress} />
      </div>
    </Link>
  );
}
