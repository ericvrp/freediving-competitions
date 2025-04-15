# Plan: Refactor Training Section with Tabs Layout

**Goal:** Restructure the `/training` section to use a consistent tabbed navigation layout. This involves creating a new layout file, renaming the current training page to "History", creating a new page for selecting training types ("Train" tab), and integrating other actions (Status, Progress, Coach, Help) into the tabs.

**Key Changes:**

1.  **New Layout:** Introduce `app/(routes)/training/layout.tsx` to host the main `<Tabs>` navigation.
2.  **New Selection Page:** Create `app/(routes)/training/select/page.tsx` triggered by the "Train" tab.
3.  **Rename History Page:** Move `app/(routes)/training/page.tsx` to `app/(routes)/training/history/page.tsx`.
4.  **Tab Integration:** Implement "Train", "History", "Status", "Progress", "Coach", and "Help" tabs in the layout.
5.  **Remove Old Button:** Eliminate the `SelectTrainingTypeForTraining` dropdown button from the history page.

**Detailed Steps:**

1.  **Create Layout File (`app/(routes)/training/layout.tsx`):**

    - Create the file `app/(routes)/training/layout.tsx`.
    - Import necessary components: `React`, `Tabs`, `TabsList`, `TabsTrigger` from `@/components/ui/tabs`, `useRouter`, `usePathname` from `next/navigation`, relevant icons (e.g., `Dumbbell`, `History`, `BarChart`, `TrendingUp`, `GraduationCap`, `HelpCircle` from `lucide-react`), and the dialog components (`TrainingProgressDialog`, `TrainingCoach`, `TrainingHelpDialog`).
    - Define a layout component that accepts `children`.
    - Implement the `<Tabs>` component structure within the layout, wrapping the `{children}`.
    - Use `usePathname` to determine the active tab based on the current route segment (e.g., `/training/history` activates "History"). Set the `value` prop on `<Tabs>` dynamically.

2.  **Implement Tabs in Layout:**

    - Inside `<TabsList>`:
      - **Train Tab:**
        - `<TabsTrigger value="select" onClick={() => router.push('/training/select')}>`
        - Include icon (e.g., `Dumbbell`) and text "Train".
        - Use responsive classes for text (`hidden sm:inline`).
      - **History Tab:**
        - `<TabsTrigger value="history" onClick={() => router.push('/training/history')}>`
        - Include icon (e.g., `History`) and text "History".
        - Use responsive classes.
      - **Status Tab:**
        - `<TabsTrigger value="status" onClick={() => router.push('/training/status')}>`
        - Include icon (e.g., `BarChart` or `EMOJI.TRAINING_STATUS`) and text "Status".
        - Use responsive classes.
      - **Progress Tab:**
        - Wrap `<TabsTrigger value="progress">` with `<TrainingProgressDialog>`. Ensure `asChild` prop is used if needed.
        - Include icon (e.g., `TrendingUp`) and text "Progress".
        - Use responsive classes.
        - _Data Dependency:_ This dialog needs `trainings` data. This might require fetching data within the layout or using a state management solution accessible by both the layout and the history page. Initially, consider fetching necessary data within the layout if feasible, or accept reduced functionality if data isn't available outside `/history`.
      - **Coach Tab:**
        - Wrap `<TabsTrigger value="coach">` with `<TrainingCoach>`. Ensure `asChild` prop is used.
        - Include icon (e.g., `GraduationCap`) and text "Coach".
        - Use responsive classes.
        - _Data Dependency:_ Similar data dependency as the Progress tab.
      - **Help Tab:**
        - Wrap `<TabsTrigger value="help">` with `<TrainingHelpDialog>`. Ensure `asChild` prop is used.
        - Include icon (e.g., `HelpCircle`) and text "Help".
        - Use responsive classes.

3.  **Create Selection Page (`app/(routes)/training/select/page.tsx`):**

    - Create the file `app/(routes)/training/select/page.tsx`.
    - Import `React`, `TRAINING_TYPES` from `@/lib/training-types`, `Link` from `next/link`, and UI components (e.g., `Card`, `CardHeader`, `CardTitle`, `CardDescription`).
    - Create a page component that maps over `TRAINING_TYPES`.
    - For each training type, render a `Link` component (perhaps styled as a `Card` or `Button`) that navigates to the specific training path (e.g., `/training/co2-table`).
    - Display the `title` and `description` for each training type.
    - Mark disabled training types appropriately.

4.  **Rename and Update History Page (`app/(routes)/training/history/page.tsx`):**

    - Rename `app/(routes)/training/page.tsx` to `app/(routes)/training/history/page.tsx`.
    - Update any internal imports or references if necessary (though Next.js routing should handle the path change).
    - **Remove `SelectTrainingTypeForTraining`:** Delete the import and usage of the `SelectTrainingTypeForTraining` component from this page.
    - **Remove `onAdd`:** Delete the `onAdd` function as adding sessions is now initiated via the "Train" tab -> selection page -> specific training page. Data saving will occur on the individual training pages.
    - **Adjust Header Layout:** Modify the `div` containing the filters and search bar to fit well under the new Tabs layout (which will be rendered by the parent `layout.tsx`). The dialog/action icons previously there are now handled by the layout tabs.

5.  **Update Status Page (`app/(routes)/training/status/page.tsx`):**

    - Ensure this page renders correctly within the new `layout.tsx`. No major changes expected unless it relied on props passed differently before.

6.  **Update Individual Training Pages (e.g., `app/(routes)/training/co2-table/page.tsx`):**

    - Ensure these pages render correctly within the new `layout.tsx`.
    - Verify that the logic for saving training data (`onSave` or similar) exists and functions correctly on these pages, as the initial `onAdd` from the old dropdown is removed.

7.  **Styling and Responsiveness:**
    - Refine Tailwind classes in the layout and pages to ensure proper spacing, alignment, and responsiveness of the tabs and content area across different screen sizes.

**Refactoring Notes:**

- The removal of the `onAdd` function from the selection process simplifies the flow. Training records should only be created _after_ a session is completed on the specific training type page.
- Managing data dependencies for dialogs (Progress, Coach) within the layout needs careful consideration. Fetching minimal required data in the layout or using a shared state/context might be necessary.

This revised plan provides a clear path to implementing the tabbed navigation structure for the entire training section.
