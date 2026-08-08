import api from "./api";
import type { WeatherResponse } from "@/types";

export async function getWeather(city?: string): Promise<WeatherResponse> {
  const { data } = await api.get("/weather", { params: city ? { city } : undefined });
  return data;
}
