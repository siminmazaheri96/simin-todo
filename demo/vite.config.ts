import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The Lovable dashboard was written for a TanStack Start + Supabase app.
// For the static demo, those modules are swapped for small local shims,
// and the shadcn components are read straight from ../Lovable_todo.
export default defineConfig({
  root: r("."),
  base: process.env.DEMO_BASE ?? "/simin-todo/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: "@tanstack/react-router", replacement: r("./src/shims/router.tsx") },
      { find: "@tanstack/react-query", replacement: r("./src/shims/query.ts") },
      { find: "@tanstack/react-start", replacement: r("./src/shims/start.ts") },
      { find: "@/integrations/supabase/client", replacement: r("./src/shims/supabase.ts") },
      { find: "@/lib/account.functions", replacement: r("./src/shims/account-functions.ts") },
      { find: "@/components/account-provider", replacement: r("./src/shims/account-provider.tsx") },
      { find: "@/lib/tasks", replacement: r("./src/lib/tasks.ts") },
      { find: "@/lib/utils", replacement: r("./src/lib/utils.ts") },
      { find: /^@\/components\/ui\/(.*)$/, replacement: r("../Lovable_todo") + "/$1" },
      { find: /^@\/components\/(.*)$/, replacement: r("../Lovable_todo") + "/$1" },
    ],
  },
  build: { outDir: r("../dist"), emptyOutDir: true },
});
