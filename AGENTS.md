# AGENTS.md

Guide for AI agents working in `aravindan22.github.io`.

## Repository Map

```text
.
├── LangGraph/      # Strictly read-only — never modify, move, or delete
├── resume.pdf      # Portfolio resume PDF (must remain at root)
├── index.html      # Main portfolio landing page (must remain at root)
├── directory.html  # Root site directory listing all pages (must remain at root)
├── frontend/       # Next.js 14 static-export web application
│   ├── AI Learning/ # AI learning items and resources
│   ├── public/     # Static assets (includes .nojekyll for GitHub Pages)
│   └── src/
│       ├── app/        # Routes and layouts (App Router)
│       ├── components/ # Reusable UI components
│       └── data/       # Extracted JSON datasets and TypeScript types
├── .github/        # Optional GitHub Pages workflow(s)
├── AGENTS.md       # Agent guide (this file)
└── Rules.md        # Concise project rules
```

## Strict Boundaries

- **Never touch `LangGraph/`**: treat it as strictly read-only.
- **Keep `index.html`, `directory.html`, and `resume.pdf` at the repo root**: do not move, rename, or break links to them.
- **All new web pages live in `frontend/`**: add routes in `frontend/src/app/`, UI components in `frontend/src/components/`, and structured data in `frontend/src/data/`.
- **Keep the root clean**: do not add loose scripts, standalone HTML pages, or build artifacts at the repository root.

## Development & Build Commands

The workspace targets **Node 18** with **Next.js 14** (`14.2.x`).

```bash
cd frontend && npm install
cd frontend && npm run dev
cd frontend && npm run build
cd frontend && npm run lint
```

## GitHub Pages Static Export Conventions

- Configure `frontend/next.config.mjs` with:
  - `output: 'export'`
  - `images: { unoptimized: true }`
  - `trailingSlash: true`
- Static build output is generated in `frontend/out/`.
- Keep `frontend/public/.nojekyll` so GitHub Pages serves `_next/` assets properly.
- Do **not** use SSR, API routes (`route.ts`), Server Actions, middleware, or runtime Node.js server features.
- Keep `frontend/` Node 18 compatible (Next.js 14, React 18).
- Verify `cd frontend && npm run build` passes before finishing or deploying changes.

See [Rules.md](./Rules.md) for the enforced project rules.
