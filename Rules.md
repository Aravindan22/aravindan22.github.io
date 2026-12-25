# Rules.md

Project rules for `aravindan22.github.io`.

1. **Strict Root Structure**
   - Only `LangGraph/`, `resume.pdf`, `index.html`, `directory.html`, `frontend/`, `AGENTS.md`, and `Rules.md` should be visible at the repository root.
   - `.github/` is allowed for the GitHub Pages deployment workflow.

2. **`LangGraph/` Is Read-Only**
   - `LangGraph/` must remain completely untouched. Do not modify, move, rename, or delete any file inside it.

3. **Static-Export Constraints**
   - The `frontend/` app must build cleanly as a static Next.js 14 export for GitHub Pages (`output: 'export'`, `images: { unoptimized: true }`).
   - Do not use SSR, API routes, Server Actions, or features requiring a live Node.js server.
   - Maintain Node 18 compatibility.

4. **Directory Organization (`frontend/src/`)**
   - Content and datasets live in `frontend/src/data/`.
   - Reusable UI components live in `frontend/src/components/`.
   - Routes and pages live in `frontend/src/app/`.

5. **Theme & Responsiveness**
   - Preserve dark/light theme support across all pages (keep theme toggles hydration-safe).
   - Maintain responsive layouts for mobile and desktop viewports.

6. **Build Gate**
   - `cd frontend && npm run build` must succeed with no errors before merging or deploying.
