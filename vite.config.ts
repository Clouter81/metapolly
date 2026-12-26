import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relatieve basis: werkt op "/", "/metapolly/" en elke andere statische host.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
