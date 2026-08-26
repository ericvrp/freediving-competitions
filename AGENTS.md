# Project Instructions

## File Modification Guidelines

When making targeted changes to existing files, prefer `apply_patch` or the smallest available edit over rewriting the entire file to avoid unintended formatting changes.

1. **Precision with targeted patches:** Ensure patch context precisely matches the current file content, including indentation, line breaks, quotes, and trailing commas.
2. **Reference current state:** After a write or edit operation, re-read the file immediately before subsequent targeted patches so the patch is based on the actual current state, including auto-formatting applied by the user's editor.

## Next.js Static Export Considerations

When working with Next.js and `output: 'export'`, be aware of the following incompatibilities:

- Dynamic routes (for example, `[param]` and `[[...param]]`) are not compatible with static export unless `generateStaticParams()` is implemented for all possible paths.
- Server Actions are not supported with static export.

If a task requires using a mobile wrapper such as Capacitor and static export is not feasible due to these incompatibilities, consider using the development-server approach where the mobile wrapper loads the application from the local Next.js development server (for example, `http://10.0.2.2:3000` for the Android emulator).

Check for these incompatibilities early in tasks involving Next.js static export to determine the most appropriate approach.

## Project Tech Stack Guidelines

- Keep existing code, comments, and structure as much in place as possible. Make minimal changes and do not reformat unrelated code.
- For UI styling tasks that require visual fine-tuning, apply minimal changes to each individual adjustment. The overall process may involve several such iterative steps based on user feedback.

### Runtime and Package Commands

- Use Bun as the runtime instead of Node/npm.
  - Prefer `bunx` over `npx` and `bun` over `npm` for package-related commands, such as `bun install`, `bun run`, and `bunx <package>`.
  - For TypeScript projects, leverage Bun's native TypeScript support, which often eliminates the need for separate `tsc` build steps and associated `prepare` scripts unless specific compilation artifacts are required for distribution or other tooling.
  - For Bun-only projects, keep `package.json` minimal when appropriate. Consider removing build scripts, prepare scripts, TypeScript-based watch scripts, `bin` and `files` fields, and development dependencies used only for `tsc` or npm-specific tooling when they are not needed.
- Use `bunx --bun shadcn@latest add <component>` to add a UI component from the library.

### Project Conventions

- Use Tailwind for styling.
- Use Supabase Authentication.
- Use the `@/...` syntax for local imports.
- Start client components with `"use client"`.
- Use `import { toast } from "sonner"` for toast, snackbar, and notification messages.
- `TooltipProvider` is already in the component tree.
- Quote or escape pathnames that contain special characters.
- Handle browser vendor prefixes for DOM APIs, such as `webkitFullscreenElement` and `mozFullScreenElement`, carefully. If TypeScript complains, use a narrow type cast such as `as any` for the specific property access or check whether augmented type definitions are available.

### Supabase Type Generation

When regenerating Supabase TypeScript types with `supabase gen types typescript`, first check `package.json` for a dedicated script, such as `supabase:generate:types`, that may already include the `--project-id`. Use that script when available. If it is not available, consult `supabase/config.toml` or ask the user.
