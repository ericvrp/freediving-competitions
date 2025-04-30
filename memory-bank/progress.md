# Progress

## What Works

- Basic project structure is in place (Next.js App Router).
- Core dependencies are installed (Bun, React, Next.js, Supabase, Tailwind).
- Memory Bank system initialized.
- `.clinerules` are defined.
- Some UI components and routes exist, but functionality needs verification.
- Capacitor asset generation (`@capacitor/assets`) setup complete using `assets/` directory and `bun run capacitor:assets` script.
- Optional Capacitor splash screen plugin (`@capacitor/splash-screen`) installed and configured in `capacitor.config.dev.ts`.

## What's Left to Build

- Populate Memory Bank with detailed project-specific information beyond initial setup.
- Implement and verify core features outlined in `projectbrief.md` (authentication, calendars, training tools, admin functions, etc.).
- Flesh out UI components and ensure responsiveness.
- Implement data fetching and state management logic thoroughly.
- Set up and test database interactions (Supabase).
- Implement scraping logic if required (AIDA/CMAS).
- Set up notification systems (webpush).
- Write tests.
- Configure deployment.

## Current Status

- Initial Setup / Memory Bank Population / Capacitor Asset Setup. The project structure exists, core functionality is likely placeholder or incomplete, but native app icons and splash screens can now be generated.

## Known Issues

- Functionality of existing components and routes is unverified.
- Memory Bank requires detailed population based on actual project state and goals.
- Missing comprehensive tests.

## Evolution of Project Decisions

- Initial decision to implement the Memory Bank system as per `.clinerules`.
- Choice of tech stack (Next.js, Bun, Supabase, Tailwind) seems established.
