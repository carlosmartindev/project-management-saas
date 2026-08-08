import { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";
import * as weatherService from "@/services/weatherService";
import type { WeatherResponse } from "@/types";

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    weatherService
      .getWeather()
      .then(setWeather)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />;
  }

  // Si el backend no tiene configurada la API key, o falla, ocultamos el
  // widget en lugar de mostrar un error molesto en el dashboard.
  if (error || !weather) {
    return null;
  }

  return (
    <div className="flex items-center justify-between rounded-xl border border-brand-100 bg-gradient-to-r from-brand-50 to-white p-5">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <CloudSun className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">{weather.city}</p>
          <p className="text-2xl font-bold text-slate-900">
            {Math.round(weather.temperature_c)}°C
          </p>
        </div>
      </div>
      <div className="text-right text-sm text-slate-500">
        <p className="capitalize">{weather.description}</p>
        <p>Humedad: {weather.humidity}%</p>
      </div>
    </div>
  );
}
