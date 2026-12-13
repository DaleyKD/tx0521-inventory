import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  server: { port: 3200, strictPort: true, fs: { strict: "extended" } },
  // lucide-react ships "use client" modules; pre-bundling them confuses vinext.
  optimizeDeps: { exclude: ["lucide-react"] },
  plugins: [
    tailwindcss(),
    vinext(),
    cloudflare({ viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] } }),
  ],
});
