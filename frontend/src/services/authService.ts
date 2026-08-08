import api from "./api";
import type { User } from "@/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  full_name: string;
  password: string;
}

export async function login({ email, password }: LoginPayload): Promise<string> {
  // El backend usa OAuth2PasswordRequestForm: espera form-urlencoded, no JSON.
  const params = new URLSearchParams();
  params.append("username", email);
  params.append("password", password);

  const { data } = await api.post("/auth/login", params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return data.access_token as string;
}

export async function register(payload: RegisterPayload): Promise<User> {
  const { data } = await api.post("/auth/register", payload);
  return data;
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get("/auth/me");
  return data;
}
