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
6.  **Multiple lanes/zones functionality** ✅ **Completed**

- ✅ Basic zone display in table (as part of Step 5)
- ✅ Data model updated:
  - Zone field type changed from number to string in OfficialTop
  - Added type validation in schema
- ✅ Add Starts dialog enhanced:
  - Added number of zones input (range: 1-10)
  - Added validation and constants (MINIMUM_ZONES, DEFAULT_ZONES, MAXIMUM_ZONES)
  - Added proper bounds checking
- ✅ Hook logic updated:
  - Modified addStarts to create zone entries
  - Break text now only set on highest zone number per time slot
  - Auto-converts zone numbers to strings
- ✅ Edit Official Top dialog enhanced:
  - Added zone editing capability with free-form text input
  - Tracks zone changes and provides choice:
    - Update only the current start's zone
    - Update all starts that have the same original zone
  - Added confirmation dialog for batch zone updates
  - Maintains string zone type during edits
  - Updated navigation to handle zone state properly
- ✅ Enhanced sorting:
  - Added secondary sort by zone when timestamps are identical
  - Using localeCompare for proper string-based zone sorting

7.  **CSV import functionality** ✅ **Completed**
    - Added Import from CSV option in the Management section of the menu
    - Implemented CSV file upload via hidden input
    - Added validation and error handling for CSV processing
    - Created confirmation dialog when importing with existing starts
    - Added proper cleanup of file input and state management
    - File handling includes:
      - Proper file selection cancellation handling
      - Clearing file input after processing
      - Validation of CSV content
8.  ~~**Header layout customization**~~ ✅ **Not Needed**
    - Initially planned for configurable display areas (clock, info lines, etc.)
    - Decided against this as we have implemented a clean, simple, hardcoded countdown header that works well
9.  **Display Improvements:** ✅ **Completed**
    - Display all athletes starting at the same time in a table format with their zones
    - ~~Editable break text (database approach)~~ (Implemented via localStorage as part of Step 6)
    - ~~Update countdown help dialog~~ (`components/competition-countdown/competition-countdown-help-dialog.tsx`) (Updated for menu icons, mute/unmute toast, "Add Starts" dialog changes including default break state, "Zone" column in table display, break text editing, simultaneous start highlighting, and multiple athlete display)
