import axios from "axios";

// Usamos ruta relativa: en desarrollo, el proxy de Vite (vite.config.ts)
// la redirige al backend, evitando problemas de CORS.
const api = axios.create({
  baseURL: "/api/v1",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token inválido/expirado -> cerramos sesión y mandamos a login.
    // Nota: 402 (sin suscripción) NO se maneja aquí a propósito, cada
    // pantalla lo captura para mostrar el paywall en contexto.
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
