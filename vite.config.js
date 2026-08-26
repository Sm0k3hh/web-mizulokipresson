import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Config estándar de Vite + React. Nada especial acá: cuando migres a
// Next.js para Vercel, este archivo ya no se usa.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
