Keep existing code, comments, etc. as much in place as possible. Do not try to improve code by inserting or remove linebreaks etc.. i.e. don't care about whitespace. Make minimal changes!
(Note: For UI styling tasks that require visual fine-tuning, "minimal changes" applies to each individual adjustment. The overall process may involve several such iterative steps to achieve the desired visual result based on user feedback.)

Use

- Bun as runtime instead of node/npm
  - Explicitly prefer `bunx` over `npx` and `bun` over `npm` for all package-related commands (e.g., `bun install`, `bun run`, `bunx <package>`).
  - For TypeScript projects, leverage Bun's native TypeScript support, which often eliminates the need for separate `tsc` build steps (`build` scripts) and associated `prepare` scripts, unless specific compilation artifacts are required for distribution or other tooling.
  - For Bun-only projects, strive for minimal `package.json` configurations. Consider removing:
    - `build` scripts (if Bun can directly run `.ts` files).
    - `prepare` scripts (if they only depend on `build` scripts that are no longer needed).
    - `watch` scripts that rely on `tsc` (Bun's `--watch` can often suffice).
    - `bin` and `files` fields (if not distributing a compiled binary).
    - `devDependencies` that are solely for `tsc` or `npm`-specific tooling (e.g., `typescript` and `@types/node` if Bun's internal type-checking is sufficient for development).
- Tailwind for styling
- bunx --bun shadcn@latest add <component> to add a UI component from the library
- Supabase Authentication
- "@/..." syntax for local imports
- starts with "use client"; for client components
- import { toast } from "sonner" for toast/snackbar/notifications
- TooltipProvider is already in the component tree
- quotes or escape characters when working with pathnames with special characters
- Handle browser vendor prefixes for DOM APIs (e.g., `webkitFullscreenElement`, `mozFullScreenElement`) carefully. If TypeScript complains, consider type casting (`as any`) for the specific property access or check if augmented type definitions are available.

---

# Supabase Project ID for Type Generation:

When regenerating Supabase TypeScript types using `supabase gen types typescript`, always first check `package.json` for a dedicated script (e.g., `supabase:generate:types`) that might already include the `--project-id`. Use this script if available. If not, then consult `supabase/config.toml` or ask the user.
