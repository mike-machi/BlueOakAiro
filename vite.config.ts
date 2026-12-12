import { defineConfig, loadEnv, type ViteDevServer, type PreviewServer } from "vite";
import { createContentApi } from "./server/content-api.mjs";
import { authService, authorizeAdmin } from "./server/auth-adapter.mjs";
import { createAuthRoutes } from "./server/auth-routes.mjs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readPort } from "./scripts/port.mjs";

// Development and built-site preview must expose the same server-side API.
function attachApis(server: ViteDevServer | PreviewServer) {
  const env = { ...loadEnv(server.config.mode, server.config.envDir, ""), ...process.env };
  const authRoutes = authService ? createAuthRoutes({ authService }) : null;
  const api = createContentApi({ env, authorize: authorizeAdmin });
  server.middlewares.use((req, res, next) => {
    const pathname = new URL(req.url || "/", "http://localhost").pathname;
    const dispatch = authRoutes
      ? authRoutes(req, res, pathname).then((handled) => handled || api(req, res, pathname))
      : api(req, res, pathname);
    dispatch.then((handled) => { if (!handled) next(); }).catch(next);
  });
}

export default defineConfig({
  optimizeDeps: { exclude: ["@electric-sql/pglite"], include: ["react", "react-dom", "react-router", "motion/react"] },
  plugins: [react(), tailwindcss(), {
    name: "blue-oak-content-api",
    configureServer: attachApis,
    configurePreviewServer: attachApis
  }],
  server: {
    hmr: { clientPort: 443, protocol: "wss" },
    host: "0.0.0.0",
    port: parseInt(process.env.PORT || "5173", 10),
    strictPort: true,
    allowedHosts: true
  },
  preview: {
    host: "0.0.0.0",
    port: readPort(4173),
    strictPort: true
  }, resolve: { dedupe: ["react", "react-dom", "react-router"] }
});