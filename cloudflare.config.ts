import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./dist/_worker.js" with { type: "cf-worker" };

// Custom domains remain dashboard-managed during the verified hostname cutover.
export default defineConfig(({ mode }) => ({
  worker: {
    name: "zfb-example-ai-summarizer-ai",
    entrypoint,
    compatibilityDate: "2026-05-01",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: true,
    previewUrls: true,
    env: { ASSETS: bindings.assets(), ...(mode === "production" ? { AI: bindings.ai() } : {}) },
    assets: { notFoundHandling: "404-page", runWorkerFirst: false },
  },
}));
