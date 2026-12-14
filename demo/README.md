# Live demo

A standalone build of the Lovable dashboard (`Lovable_todo/`) that runs entirely in the browser,
published to GitHub Pages: https://siminmazaheri96.github.io/simin-todo/

- **No backend.** The FastAPI + MySQL API is not used. Tasks start from sample data
  (`demo/src/lib/tasks.ts`) and every change is saved in the visitor's `localStorage`.
  "Reset demo data" in the welcome toast restores the sample tasks.
- **Sign-in and Settings are disabled.** The Lovable code expects TanStack Start + Supabase;
  `demo/src/shims/` replaces those modules with small stand-ins (see the aliases in
  `demo/vite.config.ts`). The files in `Lovable_todo/` are used unchanged.
- **Deploys automatically** on every push to `main` that touches `Lovable_todo/`, `demo/` or the
  root `package.json`, via `.github/workflows/deploy-demo.yml`.

## Run locally

```bash
npm ci
npm run dev       # http://localhost:5173/simin-todo/
npm run build     # outputs to dist/
```
