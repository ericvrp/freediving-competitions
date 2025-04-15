# Plan for Homepage Version 2 Implementation

This document outlines the plan to implement HOMEPAGE_VERSION 2 for the application, focusing on using images from `public/landing/` to create a more attractive and feature-driven landing page for authenticated users, while respecting user settings for feature visibility.

## Objectives

- Replace the placeholder implementation for `HOMEPAGE_VERSION = 2` in `app/(routes)/page.tsx`.
- Display key application features (Calendars, Countdown, Day Schedule, Points, Training) visually using corresponding images.
- Ensure that only features enabled in the user's settings are displayed on the homepage.
- Leverage the existing `data/sidebar-content.ts` as the single source of truth for feature configuration (URL, title, image, setting key).
- Use `next/image` for optimized image loading.
- Use `next/link` for navigation.
- Apply responsive styling using Tailwind CSS.

## Implementation Steps

1.  **Modify Type Definition (`types/SidebarContent.ts`):**

    - Update the `SidebarNavItem` interface (or relevant type within `SidebarContent`) to include optional `imgSrc: string` and `alt: string` properties. This allows associating images with specific navigation items.

2.  **Update Data Source (`data/sidebar-content.ts`):**

    - Import the `sidebarContent` object.
    - For each feature intended for the homepage (Calendars, Day Schedule, Points, Training, Countdown) within the `navMain` array:
      - Add the `imgSrc` property pointing to the correct image in `public/landing/` (e.g., `imgSrc: '/landing/calendar.png'`).
      - Add the `alt` property providing descriptive text for the image (e.g., `alt: 'Competition Calendar'`).
    - **Verification Needed:** Confirm that the `requiredExperimentalFeature` values (`"dayschedule"`, `"points-page"`, `undefined`) correctly map to the keys used in the `settings` object fetched by `useSettings`. How are `undefined` cases handled? (Requires checking `lib/default-settings.ts` or `useSettings` hook implementation).

3.  **Homepage Component (`app/(routes)/page.tsx`):**

    - Locate the `case 2:` block within the `HomeContent` component.
    - Import `sidebarContent` from `data/sidebar-content.ts`.
    - Import and utilize the `useSettings` hook to get the user's `settings`.
    - Import the `useAuth` hook to check `user` authentication status.
    - Filter `sidebarContent.navMain` based on the following criteria for each item:
      - `imgSrc` property must be defined.
      - `requiresAuthentication` must be `true` (or user must be authenticated).
      - Check `requiredExperimentalFeature`:
        - If `item.requiredExperimentalFeature` is a string (e.g., `"dayschedule"`): `settings.experimental[item.requiredExperimentalFeature]` must be `true`.
        - If `item.requiredExperimentalFeature` is `undefined`: The feature's visibility depends only on the `requiresAuthentication` check (it's considered a core feature, not experimental).
    - Store the filtered results in a variable (e.g., `enabledFeatures`).
    - Render the UI:
      - Display a title (e.g., "Explore Features").
      - If `enabledFeatures` is empty, display a message (e.g., "No features enabled...").
      - If `enabledFeatures` has items, render a responsive grid (e.g., `div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"`).
      - Map over `enabledFeatures` to create a `Link` component for each feature:
        - Set `href` to `item.url`.
        - Inside the link, display an `Image` component:
          - Set `src` to `item.imgSrc`.
          - Set `alt` to `item.alt`.
          - Define appropriate `width` and `height` attributes (adjust as needed for layout).
          - Apply necessary Tailwind classes (e.g., `mx-auto mb-2 object-contain`).
        - Display the `item.title` below the image.
        - Apply Tailwind classes for styling the link block (border, padding, hover effects).

4.  **Styling:**
    - Ensure the grid layout adapts well to different screen sizes and numbers of enabled features.
    - Maintain consistency with the existing site design.
    - Adhere to `.clinerules/` regarding Tailwind usage and minimal code changes.
