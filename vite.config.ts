import { defineConfig, type UserConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { visualizer } from "rollup-plugin-visualizer";

// Native TanStack Start + Nitro config — no Lovable build wrapper dependency.
export default defineConfig(async ({ command }): Promise<UserConfig> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const plugins: any[] = [
    // tanstackStart (which includes tanstackRouter) must come before react() per plugin order rules.
    tanstackStart({ server: { entry: "server" } }),
    react(),
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
  ];

  // Nitro deployment adapter. Set NITRO_PRESET in the environment to choose:
  //   node-server  (default) — Fly.io, Railway, Render, any Node.js host
  //   vercel       — Vercel (produces .vercel/output/)
  if (command === "build") {
    const { nitro } = await import("nitro/vite");
    const preset = process.env["NITRO_PRESET"] ?? "node-server";
    plugins.push(nitro({ preset }));
    // Run with ANALYZE=true to generate dist/stats.html bundle size report
    if (process.env["ANALYZE"] === "true") {
      plugins.push(
        visualizer({ open: false, filename: "dist/stats.html", gzipSize: true, brotliSize: true }),
      );
    }
  }

  return {
    plugins,
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
    },
  };
});
