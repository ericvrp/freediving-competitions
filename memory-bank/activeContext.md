# Active Context

- **Current Focus:** Completing the integration of the Capacitor Status Bar plugin as per `docs/plan/capacitor-statusbar-integration.md`. Updating Memory Bank.
- **Recent Changes:**
  - Verified and approved the plan in `docs/plan/capacitor-statusbar-integration.md`.
  - Refined and updated global `.clinerules/plan.md`.
  - Installed `@capacitor/status-bar` plugin.
  - Configured the plugin in `capacitor.config.dev.ts` and `capacitor.config.prod.ts`.
  - Created and implemented the `hooks/use-status-bar.ts` hook.
  - Integrated the hook into `app/(routes)/layout.tsx` to set default style.
  - Integrated the hook into `components/app-sidebar.tsx` to handle status bar visibility toggle in Capacitor mode.
  - Ran `bun cap sync` to update native projects.
- **Next Steps:** Update `techContext.md`, `systemPatterns.md`, and `progress.md` in the Memory Bank. Await further instructions from the user.
- **Active Decisions:** Executed the steps outlined in `docs/plan/capacitor-statusbar-integration.md`. Guarded Capacitor API calls with `isCapacitor` check. Updated Memory Bank files as per `memory-bank.md`.
- **Important Patterns/Preferences:** Adherence to `.clinerules` is critical, especially regarding memory bank maintenance, tech stack (Bun, Next.js, Supabase, Tailwind), and minimal code changes. Use of `@/` imports. `"use client";` directive for client components.
- **Learnings/Insights:** The project is a reasonably complex Next.js application with Supabase integration, focusing on freediving competitions and training. The memory bank system is crucial for maintaining context between sessions.

_This file tracks the current work focus, recent changes, next steps, active decisions, important patterns, and project insights._
