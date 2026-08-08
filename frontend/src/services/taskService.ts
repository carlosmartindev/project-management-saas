import api from "./api";
import type { Task, TaskStatus } from "@/types";

export async function listTasks(projectId: number): Promise<Task[]> {
  const { data } = await api.get(`/projects/${projectId}/tasks`);
  return data;
}

export async function createTask(
  projectId: number,
  payload: { title: string; description?: string | null; assignee_id?: number | null }
): Promise<Task> {
  const { data } = await api.post(`/projects/${projectId}/tasks`, payload);
  return data;
}

export async function updateTask(
  projectId: number,
  taskId: number,
  payload: Partial<{
    title: string;
    description: string;
    status: TaskStatus;
    assignee_id: number | null;
  }>
): Promise<Task> {
  const { data } = await api.put(`/projects/${projectId}/tasks/${taskId}`, payload);
  return data;
}

export async function deleteTask(projectId: number, taskId: number): Promise<void> {
  await api.delete(`/projects/${projectId}/tasks/${taskId}`);
}
