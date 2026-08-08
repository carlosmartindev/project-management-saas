export type UserRole = "admin" | "user";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export type SubscriptionPlan = "monthly" | "annual";
export type SubscriptionStatus = "active" | "expired" | "cancelled" | "none";

export interface Subscription {
  id: number;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  start_date: string | null;
  end_date: string | null;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
  progress: number;
}

export type TaskStatus = "todo" | "in_progress" | "done";

export interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  assignee_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface WeatherResponse {
  city: string;
  temperature_c: number;
  description: string;
  humidity: number;
  icon: string;
}
