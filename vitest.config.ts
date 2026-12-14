// Separate from vite.config.ts so tests do not start the Cloudflare and vinext plugins.
import { defineConfig } from "vitest/config";

export default defineConfig({ test: { include: ["src/**/*.test.ts"] } });
