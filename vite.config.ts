import { defineConfig, loadEnv, type ViteDevServer, type PreviewServer } from "vite";
import { createContentApi } from "./server/content-api.mjs";
import { authorizeAdmin } from "./server/auth-adapter.mjs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readPort } from "./scripts/port.mjs";

// Development and built-site preview must expose the same server-side API.
function attachContentApi(server: ViteDevServer | PreviewServer) {
  const env = { ...loadEnv(server.config.mode, server.config.envDir, ""), ...process.env };
  const api = createContentApi({ env, authorize: authorizeAdmin });
  server.middlewares.use((req, res, next) => {
    const pathname = new URL(req.url || "/", "http://localhost").pathname;
    api(req, res, pathname).then((handled) => {if (!handled) next();}).catch(next);
  });
}

export default defineConfig({
  optimizeDeps: { exclude: ["@electric-sql/pglite"], include: ["react", "react-dom", "react-router", "motion/react"] },
  plugins: [react(), tailwindcss(), {
    name: "blue-oak-content-api",
    configureServer: attachContentApi,
    configurePreviewServer: attachContentApi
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