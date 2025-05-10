# Plan: Countdown Feature Improvements

## Implementation Priorities

1.  **Icons in the hamburger menu** (`components/competition-countdown/competition-countdown-menu.tsx`) ✅ **Completed**
2.  **UX: Extra toast messages** (after adding starts, for mute/unmute, edit last start, delete all starts, after basic editing a start (after clicking on the row in the table)) ✅ **Completed**
3.  **UX: Mute/unmute indicator area** (prominent red icon/text on countdown display) ✅ **Completed (including visual refinements for spacing)**
4.  **Refine Countdown Table Display** (`components/competition-countdown/competition-countdown-table.tsx` & `competition-countdown-row.tsx`):
    - Renamed "Name" header to "Athlete".
    - Reordered headers to "Official Top", then "Athlete".
    - Removed "#" column entirely (header and data cells).
    - Ensured data cell order matches header order.
    - Styled "Official Top" column with a width of `w-64` (16rem) and text truncation.
    - Set the entire table to be `table-fixed`, wrapped in a centered `div` with `max-w-3xl`, and the table itself uses `w-full`.
      ✅ **Completed**
5.  **"Add Starts" dialog: Break/no breaks checkbox and functionality** (`components/competition-countdown/competition-countdown-add-starts-dialog.tsx`) ✅ **Completed**
    - Added `zone` (now mandatory) and `followingBreakText` to `types/OfficialTop.ts`.
    - Updated `hooks/use-competition-countdown.ts` to provide a default `zone` of `1` for new starts.
    - Removed `defaultBreakText` from settings (`lib/default-settings.ts`).
    - Added "Breaks" checkbox to `components/competition-countdown/competition-countdown-add-starts-dialog.tsx` (initialized with new `DEFAULT_INCLUDE_BREAKS` constant).
    - Updated `hooks/use-competition-countdown.ts` to handle `includeBreaks` and use a hardcoded "Break" string for `followingBreakText`.
    - Conditionally hid break-related input fields in the dialog based on the "Breaks" checkbox.
    - Adjusted checkbox alignment and label text based on feedback.
    - Updated `components/competition-countdown/competition-countdown-help-dialog.tsx` to reflect these changes.
    - Added "Zone" column to the countdown table display (`competition-countdown-table.tsx` and `competition-countdown-row.tsx`) between "Official Top" and "Athlete", and updated break row to use `followingBreakText`.
6.  **Multiple lanes/zones functionality** (data model, hook logic, dialog input, table display - Note: Basic zone display in table implemented as part of Step 5 feedback)
7.  **CSV import functionality** (new tab in "Add Starts" dialog, parsing, validation)
8.  **Header layout customization** (configurable display areas for clock, info lines, etc.)
9.  **Nice to haves:**
    - Editable break text (database approach)
    - Update countdown help dialog (`components/competition-countdown/competition-countdown-help-dialog.tsx`) (Updated for menu icons, mute/unmute toast, "Add Starts" dialog changes including default break state, and new "Zone" column in table display)

---

## Multiple Starts at Same Official Top Time (Zones/Lanes) & CSV Import

**Objective:** Allow scheduling multiple athletes to start simultaneously at the same official top time by introducing the concept of "zones" or "lanes". Enhance the "Add Starts" dialog to support both manual entry and importing starts from a CSV file. This will significantly improve the flexibility and efficiency of competition scheduling.

**1. Data Model Changes:**

- **`types/OfficialTop.ts`:**
  - Add a new mandatory field `zone: number;` to the `OfficialTop` interface. This field will identify the specific zone or lane an athlete is assigned to for a given start time. New starts default to zone `1`.
  - (The existing `name?: string;` field in `OfficialTop` will be used for the athlete's name from CSV.)
  - Add an optional field `followingBreakText?: string;` to store custom text for a break that occurs _after_ this `OfficialTop` entry.
  - (Remove `isBreak?: boolean;` and `breakText?: string;` if they were previously considered, as breaks are now implicitly defined by time gaps and `followingBreakText`.)
- **Database (`official_tops` table or equivalent):**
  - Add a nullable column `following_break_text TEXT` to store the custom text for the break following an official top.

**2. Backend/Logic Changes (Likely within `hooks/use-competition-countdown.ts` or related logic):**

- **Modify Start Generation Logic (Manual Tab):**
  - The `onAddStarts` function will generate `OfficialTop` objects for actual starts.
  - If breaks are enabled and a break is due after a specific time slot (i.e., after all athletes starting at a particular `officialTop` timestamp have been scheduled):
    - Identify all `OfficialTop` entries corresponding to that last time slot before the break.
    - Set the `followingBreakText` property on the `OfficialTop` entry within that group that has the highest `zone` number (or the first one encountered if zones aren't applicable or are all 1). This text will be a hardcoded "Break", which can be individually overridden later via table interaction.
  - The break itself is not an `OfficialTop` object. Its existence is inferred by the time gap to the next actual start and the presence of `followingBreakText` on one of the preceding `OfficialTop` entries for that time slot.
  - If `includeBreaks` is false in the dialog, `breakAfterEveryXStarts` will be passed as `EFFECTIVELY_NO_BREAKS_THRESHOLD`.
- **CSV Import:**
  - CSV import will only create `OfficialTop` entries for actual starts. `followingBreakText` will not be populated directly from CSV. Breaks after imported starts would initially use the default break text if breaks are generally enabled.
- **Updating/Saving `OfficialTop`:**
  - When an `OfficialTop` item's `followingBreakText` is modified by the user (see UI changes below), the hook must update this property for the correct `OfficialTop` object in its state and persist this change to the database (e.g., update the specific row in the `official_tops` table).
- **Mute/Unmute Feedback:**
  - In `useCompetitionCountdown`, when `isMuted` is toggled, use `toast()` from `sonner` to provide feedback.
    - Example: `toast.info(newMutedState ? "Sound muted" : "Sound unmuted");`

**3. UI Changes - Add Starts Dialog (`components/competition-countdown/competition-countdown-add-starts-dialog.tsx`):**

- **Tabbed Interface:** (As planned)
- **Manual Entry Tab:** (As planned, including "Include Breaks" checkbox)
- **Import CSV Tab:** (As planned, including "Competition Date for CSV (Fallback)" date picker)
- **User Feedback on Add Starts:**
  - After successfully adding starts (either manually or via CSV import) and the dialog closes, display a toast notification (using `sonner`).
  - Toast message example: "Starts added successfully. You can add more via the menu if needed."

**4. UI Changes - Countdown Table (`components/competition-countdown/competition-countdown-table.tsx`):**

- **Display Zone Information:** (Implemented: "Zone" column added between "Official Top" and "Athlete" in `competition-countdown-table.tsx` and `competition-countdown-row.tsx`.)
- **Display Athlete Name:** (As planned)
- **Column Header Renaming & Reordering:** (Current: Official Top, Zone, Athlete. Plan was OT, Athlete, Zone. User feedback prioritized.)
- **Column Removal:** ("#" column - as previously planned)
- **Break Row Display & Editing:**
  - Break row now displays `top.followingBreakText || "Break"`.
  - **Identification:** A break is identified after a group of starts sharing the same `officialTop` timestamp if:
    - At least one `OfficialTop` entry in that group (specifically, the one with the highest zone number for that OT) has a `followingBreakText` value.
    - AND the time difference between this group's `officialTop` and the `officialTop` of the _next chronological start_ (which might be in a different time slot) corresponds to the configured break duration.
  - **Rendering:** If a break is identified after a time slot:
    - Render a special "break row" immediately after all rows corresponding to that time slot.
    - This row should span relevant columns.
    - Display the `followingBreakText` found on the relevant `OfficialTop` entry (e.g., the one with the highest zone in the preceding time slot).
    - Include an "Edit" icon/button within this break row. Clicking it opens a dialog to modify the `followingBreakText` of that specific `OfficialTop` entry.
  - **Edit Break Text Dialog (New Component - e.g., `EditBreakTextDialog.tsx`):**
    - Takes the `id` (or unique identifier) of the specific `OfficialTop` entry whose `followingBreakText` is being edited, and its current `followingBreakText` as props.
    - Provides an input field to change the text.
    - On save, calls a function in `useCompetitionCountdown` to update the `followingBreakText` for the specified `OfficialTop` entry in state and database.

**5. Constants:**
(No changes from previous version of this section)

**Summary of Changes to `CompetitionCountdownAddStartsDialogPropsProps`:**
(No changes from previous version of this section)

## UI Changes - Competition Countdown Menu Icons (`components/competition-countdown/competition-countdown-menu.tsx`)

- **Mute/Unmute Action:**
  - The existing `onClick` handler for the mute/unmute `DropdownMenuItem` already toggles `competitionCountdown.isMuted`. This action will now also trigger the toast notification from the hook.
    (Other parts of this section remain as previously planned regarding icons for other menu items)

## Overlap Detection and Confirmation for Adding Starts

(No changes to this section from previous plan, but it applies to both manual and CSV imported starts)

## Customizable Countdown Display Layout & Muted State Visuals

**Objective:** Allow users to customize the information displayed in different areas of the main countdown screen, and provide clear visual feedback when the countdown is muted.

**1. Define Display Areas (Enum):**
(No changes from previous version of this section)

- Create a new enum, e.g., `CountdownDisplayArea` in a relevant types file (e.g., `types/TimerVisualType.ts` or a new `types/CountdownDisplay.ts`).
- Based on the screenshot and common needs, potential areas:
  ```typescript
  export enum CountdownDisplayArea {
    MAIN_PRIMARY = "MAIN_PRIMARY", // Large top display area (e.g., "11:34:00")
    INFO_LINE_PRIMARY = "INFO_LINE_PRIMARY", // Main part of the info line (e.g., for athlete name or primary message)
    INFO_LINE_SECONDARY = "INFO_LINE_SECONDARY", // Secondary part of the info line (e.g., for time to OT or additional info)
    MUTED_INDICATOR_AREA = "MUTED_INDICATOR_AREA", // Dedicated area for mute icon/text, or could be an overlay
  }
  ```
  _(Added `MUTED_INDICATOR_AREA`)_

**2. Define Content Types (Enum):**
(No changes from previous version of this section, `MUTED_INDICATOR_AREA` will have specific rendering logic not tied to this enum directly, or we can add a `MUTED_ICON_TEXT` type if preferred for consistency in the configuration UI). For now, assume specific rendering.

- Refined potential content types:
  ```typescript
  export enum CountdownContentType {
    NONE = "NONE",
    CURRENT_TIME_HM = "CURRENT_TIME_HM",
    CURRENT_TIME_HMS = "CURRENT_TIME_HMS",
    COUNTDOWN_TO_OT = "COUNTDOWN_TO_OT",
    CURRENT_ATHLETE_NAMES_ZONES = "CURRENT_ATHLETE_NAMES_ZONES", // "John D (Z1), Jane R (Z2)" for current OT
    NEXT_ATHLETE_NAMES_ZONES = "NEXT_ATHLETE_NAMES_ZONES", // "John D (Z1), Jane R (Z2)" for next OT
    UPCOMING_ATHLETE_SUMMARY_COMPOSITE = "UPCOMING_ATHLETE_SUMMARY_COMPOSITE", // "Next: John D (Z1), Jane R (Z2) in 4:00"
    STATIC_TEXT = "STATIC_TEXT",
  }
  ```

**3. Define Layouts (Interface/Type and Presets):**
(No changes to interface from previous version of this section)

- A layout will be a mapping from `CountdownDisplayArea` to `CountdownContentType`.
- Define an interface for a layout configuration:
  ```typescript
  export interface CountdownLayoutConfig {
    id: string;
    name: string;
    areas: {
      [key in CountdownDisplayArea]?: {
        contentType: CountdownContentType;
        staticText?: string;
      };
    };
  }
  ```
- **Create at least three diverse preset `CountdownLayoutConfig` objects.**
  - **Preset 1: Default (Screenshot-like)**
    ```typescript
    const presetLayoutDefault: CountdownLayoutConfig = {
      id: "default_view",
      name: "Default View",
      areas: {
        [CountdownDisplayArea.MAIN_PRIMARY]: {
          contentType: CountdownContentType.CURRENT_TIME_HMS,
        },
        [CountdownDisplayArea.INFO_LINE_PRIMARY]: {
          contentType: CountdownContentType.UPCOMING_ATHLETE_SUMMARY_COMPOSITE,
        },
        // Muted indicator will be handled separately or via a dedicated content type if added
      },
    };
    ```
  - **Preset 2: Minimalist** (e.g., `MAIN_PRIMARY`: `COUNTDOWN_TO_OT`, `INFO_LINE_PRIMARY`: `NONE`)
  - **Preset 3: Info-Heavy** (e.g., `MAIN_PRIMARY`: `COUNTDOWN_TO_OT`, `INFO_LINE_PRIMARY`: `NEXT_ATHLETE_NAMES_ZONES`, `INFO_LINE_SECONDARY`: `CURRENT_TIME_HM`)

**4. Settings Management (`hooks/use-settings.ts` or a new dedicated hook):**
(No changes from previous version of this section regarding existing settings)

- Add state to store the `activeLayoutId: string`.
- Add state to store the user's custom mapping for each area: `customAreaSettings: { [key in CountdownDisplayArea]?: { contentType: CountdownContentType; staticText?: string; } }`.
- Add a new boolean setting: `showZoneInAthleteInfo: boolean`, default `true`.
- **(Removed `defaultBreakText` from settings.)** Individual break texts are now stored on `OfficialTop.followingBreakText`, with new breaks defaulting to a hardcoded "Break" string.
- Persist these settings to local storage.

**5. UI Changes - Countdown Display Page (e.g., `app/(routes)/countdown/page.tsx` or its main display component):**

- Fetch the active layout configuration (preset or custom), `showZoneInAthleteInfo` setting, and `isMuted` state from `useCompetitionCountdown`.
- For each `CountdownDisplayArea` defined in the active layout:
  - Retrieve the assigned `contentType` and `staticText` (if any).
  - Render the content using a helper function.
- **Muted State Visuals:**
  - **Muted Indicator:**
    - (Dimming of the clock and pulsating animation are already implemented, so no action needed for these specific effects).
    - If `CountdownDisplayArea.MUTED_INDICATOR_AREA` is used in a layout and configured (e.g., with `STATIC_TEXT` "MUTED" or a dedicated `MUTED_ICON_TEXT` type), render it there.
    - More robustly, always render a clear mute indicator (e.g., `<VolumeX className="text-red-500 h-8 w-8" />` icon and/or "MUTED" text in red, possibly larger font) in a fixed, prominent position (e.g., top right corner of the countdown display area, or overlaid) when `isMuted` is true. This ensures the muted status is always clearly visible regardless of layout choices for other areas.
    - The indicator should be styled for high visibility (e.g., red color).

**6. UI Changes - Competition Countdown Menu (`components/competition-countdown/competition-countdown-menu.tsx`):**
(No changes from previous version of this section regarding existing menu items)

- **"Select Layout" Sub-menu:** (As planned)
- **"Configure Display Areas" Dialog/Sub-menu:** (As planned)
- **New Checkbox Item for Zone Display:** (As planned)
- **(Input for Default Break Text removed from settings, as it's now hardcoded for new breaks.)**

**7. Logic for Content Retrieval:**
(No changes from previous version of this section regarding existing content types)

- The main countdown page/component will need functions to get the data for each `CountdownContentType`.
  - E.g., `getCurrentTime()`, `getOfficialTopCountdown()`, etc.
  - Functions returning athlete names or composite info (like `getUpcomingAthleteSummary`) will now need to:
    - Check `useCompetitionCountdown` for all athletes starting at the next (or current) OT.
    - Format the names:
      - Concatenate names if multiple (e.g., "John D, Jane R").
      - If `showZoneInAthleteInfo` is true, append "(Zx)" to each name.
    - Construct the full string for composite types.

**Refined `CountdownContentType` Enum:**
(No changes from previous version of this enum)

```typescript
export enum CountdownContentType {
  NONE = "NONE",
  CURRENT_TIME_HM = "CURRENT_TIME_HM",
  CURRENT_TIME_HMS = "CURRENT_TIME_HMS",
  COUNTDOWN_TO_OT = "COUNTDOWN_TO_OT", // Time to current/next OT
  CURRENT_ATHLETE_NAMES_ZONES = "CURRENT_ATHLETE_NAMES_ZONES", // Formatted name(s) (and zones if enabled) for current OT
  NEXT_ATHLETE_NAMES_ZONES = "NEXT_ATHLETE_NAMES_ZONES", // Formatted name(s) (and zones if enabled) for next OT
  UPCOMING_ATHLETE_SUMMARY_COMPOSITE = "UPCOMING_ATHLETE_SUMMARY_COMPOSITE", // "Next: {Formatted Names/Zones} in {Time to OT}"
  STATIC_TEXT = "STATIC_TEXT",
}
```

**CSV Date Handling Strategy:**
(No changes from previous version of this section)

- The system will first attempt to parse a full date and time from the `Official_Top` column for each row in the CSV. It should be flexible with common date/datetime formats.
- If a row's `Official_Top` value cannot be parsed as a full date/time (e.g., it only contains time like "HH:MM", or the date part is ambiguous/missing), the system will then use the date selected in the "Competition Date for CSV (Fallback)" `DatePicker` on the "Import CSV" tab, combining it with the time parsed from the CSV row.
- If a valid datetime cannot be constructed for a row even with the fallback date, that row should be flagged as an error.

## Documentation Updates

**Objective:** Ensure in-app help documentation is updated to reflect all new and modified features.

**1. Update `components/competition-countdown/competition-countdown-help-dialog.tsx`:**

- **Adding Starts Section:** (As planned)
- **Managing/Viewing Starts Section:** (As planned)
- **Customizable Display Layout Section (or a new Settings section):** (As planned)
- **General Settings/Menu Section:**
  - Mention the mute/unmute toggle in the menu and the toast feedback it provides.
  - Explain the visual cue when muted: the red "MUTED" indicator/icon. (Dimming and pulsating animation already exist).
- (Other help updates as previously planned regarding zones, CSV import, layout customization, etc., remain relevant).

This significantly restructures how breaks are handled and makes their text individually editable and persistent. Please review.
