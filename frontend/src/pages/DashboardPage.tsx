import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Plus } from "lucide-react";
import * as projectService from "@/services/projectService";
import type { Project } from "@/types";
import { useSubscription } from "@/context/SubscriptionContext";
import { SkeletonCard } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import ProjectCard from "@/components/projects/ProjectCard";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import LockedButton from "@/components/ui/LockedButton";
import WeatherWidget from "@/components/weather/WeatherWidget";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { isActive, loading: subscriptionLoading } = useSubscription();
  const navigate = useNavigate();

  async function loadProjects() {
    setLoading(true);
    try {
      const data = await projectService.listProjects();
      setProjects(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tus proyectos</h1>
          <p className="mt-1 text-sm text-slate-500">
            {projects.length} {projects.length === 1 ? "proyecto" : "proyectos"} en total
          </p>
        </div>
        {subscriptionLoading ? (
          <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-200" />
        ) : isActive ? (
          <button
            onClick={() => setModalOpen(true)}
            data-testid="create-project-button"
            className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo proyecto
          </button>
        ) : (
          <LockedButton testId="create-project-button" onUpgradeClick={() => navigate("/subscription")}>
            Nuevo proyecto
          </LockedButton>
        )}
      </div>

      {isActive && <WeatherWidget />}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Todavía no tienes proyectos"
          description={
            isActive
              ? "Crea tu primer proyecto para empezar a organizar tareas."
              : "Actualiza a Pro para crear tu primer proyecto."
          }
          action={
            subscriptionLoading ? (
              <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-200" />
            ) : isActive ? (
              <button
                onClick={() => setModalOpen(true)}
                data-testid="create-project-button-empty"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Crear proyecto
              </button>
            ) : (
              <LockedButton
                testId="create-project-button-empty"
                onUpgradeClick={() => navigate("/subscription")}
              >
                Crear proyecto
              </LockedButton>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(project) => {
          setProjects((prev) => [project, ...prev]);
          setModalOpen(false);
        }}
      />
    </div>
  );
}
