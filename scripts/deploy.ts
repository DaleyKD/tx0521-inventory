/**
 * Production deploy, run by Cloudflare Workers Builds on every merge to main.
 * Migrates the production database, then builds and deploys the Worker.
 * DATABASE_URL is a build variable there.
 */
import { execSync } from "node:child_process";

// Running this from a laptop would migrate whatever .env.local points at and ship to production.
if (!process.env.WORKERS_CI) throw new Error("Deploys run in Cloudflare Workers Builds. Merge to main instead.");
if (!process.env.DATABASE_URL) throw new Error("Set the DATABASE_URL build variable in Workers Builds.");

for (const command of ["drizzle-kit migrate", "vite build", "wrangler deploy --config dist/server/wrangler.json"]) {
  execSync(`npx ${command}`, { stdio: "inherit" });
}
