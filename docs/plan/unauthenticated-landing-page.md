# Plan: Unauthenticated Landing Page Redesign

## Purpose

To create a visually appealing and engaging landing page for new users who are not signed in. This page aims to provide a better first impression than the current text-based welcome message, hinting at the application's style (Ghibli-esque) and encouraging sign-up/login.

## Conditionality

This new landing page will **only** be displayed if the user is **not authenticated** AND the **`ui-improvements` experimental feature flag** is enabled in their settings. Otherwise, the original simple text-based welcome message will continue to be shown.

## Implementation Details

### 1. New Component: `AttractiveLandingPage`

- **Location:** `components/landing/attractive-landing-page.tsx`
- **Technology:** React, Next.js, Tailwind CSS, Framer Motion
- **Functionality:**
  - Displays placeholder images (`public/placeholders/landscape.png` and `public/placeholders/portrait.png`) using the Next.js `<Image>` component.
  - Uses Tailwind CSS `portrait:` and `landscape:` variants to show the appropriate image based on screen orientation.
  - Includes a captivating headline, concise text highlighting the benefits for athletes and organizers, and a prominent "Sign In / Register" button linking to `/auth/login`.
  - Supports both light and dark themes using Tailwind's `dark:` variants.
  - Incorporates animations using `framer-motion` (e.g., fade-in/slide-in for elements on load, subtle hover effects for the button) to enhance visual appeal.

### 2. Integration into `app/(routes)/page.tsx`

- The `HomeContent` component within `app/(routes)/page.tsx` will be modified.
- The new `AttractiveLandingPage` component will be imported.
- Inside the existing `if (!user)` block (which handles unauthenticated users):
  - The `experimental` settings state (already available via `useSettings`) will be checked.
  - If `experimental["ui-improvements"]` is `true`, the `<AttractiveLandingPage />` component will be rendered.
  - If `experimental["ui-improvements"]` is `false`, the original JSX containing the text-based welcome message and button will be rendered.
  - **Refactoring:** The original text-based welcome message JSX will be extracted into a new component, `components/landing/basic-landing-page.tsx`, for better organization. The `if` condition will then render either `<AttractiveLandingPage />` or `<BasicLandingPage />`.

### 3. Dependencies

- The `framer-motion` library is required for animations. Installation (`bun add framer-motion`) might be necessary if it's not already a project dependency.

### 4. Styling & Images

- Initial implementation will use the placeholder images from `public/placeholders/`.
- Styling will aim for a clean, modern look compatible with the existing application design, using Tailwind CSS.

## Future Work

- Replace placeholder images with actual Ghibli-style illustrations specifically designed for the landing page (both landscape and portrait versions).
- Refine animations based on user feedback and performance testing.
