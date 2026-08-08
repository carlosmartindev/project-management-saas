import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 10000,
    video: false,
    retries: {
      runMode: 1,
      openMode: 0,
    },
    env: {
      // URL del backend, por si algún test necesita hacer setup vía API directamente
      apiUrl: "http://localhost:8000/api/v1",
    },
    setupNodeEvents() {
      // No se requieren plugins de Node por ahora.
    },
  },
});
