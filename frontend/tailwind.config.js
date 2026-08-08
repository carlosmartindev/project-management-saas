/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Marca (botones primarios, links, acentos)
        brand: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6", // violet-500
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },
        // Éxito / estado activo (suscripción activa, tarea completada)
        success: {
          50: "#ecfdf5",
          100: "#d1fae5",
          500: "#10b981", // emerald-500
          600: "#059669",
          700: "#047857",
        },
        // Alertas / cancelaciones / expiración
        warning: {
          50: "#fffbeb",
          100: "#fef3c7",
          500: "#f59e0b", // amber-500
          600: "#d97706",
        },
        danger: {
          50: "#fff1f2",
          100: "#ffe4e6",
          500: "#f43f5e", // rose-500
          600: "#e11d48",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        "progress-fill": {
          "0%": { width: "0%" },
          "100%": { width: "var(--progress-value, 0%)" },
        },
      },
      animation: {
        "progress-fill": "progress-fill 0.6s ease-out forwards",
      },
    },
  },
  plugins: [],
};
