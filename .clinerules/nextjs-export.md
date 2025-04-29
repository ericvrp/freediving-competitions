# Next.js Static Export Considerations

When working with Next.js and `output: 'export'`, be aware of the following incompatibilities:

- Dynamic routes (e.g., `[param]`, `[[...param]]`) are not compatible with static export unless `generateStaticParams()` is implemented for all possible paths.
- Server Actions are not supported with static export.

If a task requires using a mobile wrapper like Capacitor and static export is not feasible due to these incompatibilities, consider using the development server approach where the mobile wrapper loads the application from the local Next.js development server (e.g., `http://10.0.2.2:3000` for Android emulator).

Check for these incompatibilities early in tasks involving Next.js static export to determine the most appropriate approach.
