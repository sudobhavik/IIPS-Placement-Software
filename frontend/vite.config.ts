import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    proxy: {
      "/api": {
        // In Docker, 'backend:8000' is the backend container.
        // If running locally without Docker, 'localhost:8000'.
        target: process.env.VITE_BACKEND_URL || "http://backend:8000",
        changeOrigin: true,
      },
    },
  },
});
