import api from "./api";
import type { Project } from "@/types";

export async function listProjects(): Promise<Project[]> {
  const { data } = await api.get("/projects");
  return data;
}

export async function getProject(id: number): Promise<Project> {
  const { data } = await api.get(`/projects/${id}`);
  return data;
}

export async function createProject(payload: {
  name: string;
  description: string | null;
}): Promise<Project> {
  const { data } = await api.post("/projects", payload);
  return data;
}

export async function updateProject(
  id: number,
  payload: Partial<{ name: string; description: string }>
): Promise<Project> {
  const { data } = await api.put(`/projects/${id}`, payload);
  return data;
}

export async function deleteProject(id: number): Promise<void> {
  await api.delete(`/projects/${id}`);
}

export async function addMember(projectId: number, userEmail: string): Promise<Project> {
  const { data } = await api.post(`/projects/${projectId}/members`, {
    user_email: userEmail,
  });
  return data;
}
