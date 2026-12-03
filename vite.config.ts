
/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
/*
  preview: {
    allowedHosts: ["task-manager-frontendv2.onrender.com"],
  },
*/
preview: {
  host: "0.0.0.0",
  port: Number(process.env.PORT) || 4173,
  strictPort: true,
  allowedHosts: true,
},
  server: {
    proxy: {
      "/api": {
        target: "https://task-manager-rrgb.onrender.com",
        changeOrigin: true,
      },
    },
  },

  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    clearMocks: true,
    restoreMocks: true,
  },
});
