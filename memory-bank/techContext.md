# Tech Context

- **Technologies Used:** TypeScript, Next.js (App Router), React, Bun, Tailwind CSS, Supabase (Authentication, Database), Shadcn/ui (likely, based on components.json), Sonner (for toasts).
- **Development Setup:** Run `bun install` to install dependencies, `bun dev` to start the development server. Supabase local development or connection to a hosted instance is required.
- **Technical Constraints:** Must adhere to `.clinerules` provided (global and workspace-specific). Use Bun runtime. Minimal changes to existing code formatting preferred.
- **Dependencies:** Next.js, React, Supabase, Tailwind CSS, Shadcn/ui components, Sonner, `@capacitor/assets` (for generating native icons/splash), `@capacitor/splash-screen` (optional splash customization). Check `package.json` for a full list.
- **Tool Usage Patterns:** Bun for package management and runtime. `bunx --bun shadcn@latest add` for UI components. `bun run capacitor:assets` to generate native icons/splash screens from source images in `assets/`. Git for version control. Cline for development assistance, following `.clinerules` and maintaining this memory bank. Supabase CLI for database migrations (likely). Prettier for code formatting (settings defined in `.clinerules`). ESLint for linting.

_This file covers the technologies used, development setup, technical constraints, dependencies, and tool usage patterns._
