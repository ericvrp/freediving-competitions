# Plan: O2 and CO2 Training Tables

## Objective

Add O2 (Oxygen) and CO2 (Carbon Dioxide) training tables to the application, allowing users to configure and execute these specific training protocols.

## Background

Currently, the application supports minimal, manual, and adaptive recovery training tables. O2 and CO2 tables differ in how breath-hold and recovery times progress:

- **O2 Table:** Breath-hold times typically increase while recovery time remains constant.
- **CO2 Table:** Breath-hold time typically remains constant while recovery times decrease.

The current implementation uses a single `recoveryTime` number. This needs to be adapted to handle sequences of varying recovery times (and potentially hold times). The training should also automatically conclude after the last sequence element.

## Proposed Changes

1.  **Data Structures (`types/Training.ts`):**

    - Introduce new `TrainingType` enum values, e.g., `"O2 Table"`, `"CO2 Table"`.
    - Define **new schemas** for the `data` field within `TrainingSchema` for these types:
      - **`CO2TableDataSchema`:**
        - `holdTime: number` (single value)
        - `recoveryTimes: number[]` (array of recovery durations)
        - `finiteTraining: boolean` (true = stop after last recovery, false = repeat last pair)
      - **`O2TableDataSchema`:**
        - `holdTimes: number[]` (array of hold durations)
        - `recoveryTime: number` (single value)
        - `finiteTraining: boolean` (true = stop after last hold, false = repeat last pair)
    - Rename the existing `AdaptiveRecoveryTrainingSchema` to `StandardTableDataSchema` (or similar) for types like `"minimal recovery"`, `"manual"`, `"adaptive recovery"`. This schema will continue to use `breathholdInfo: BreathholdInfo[]`. These types likely remain implicitly infinite (manual stop) for now.

2.  **UI Components (`components/training/`):**

    - Create a new configuration component (`TrainingTableConfigurator.tsx`) that adapts based on the selected type (received as a prop).
    - This component should allow users to:
      - **For CO2:** Input single `holdTime`, manage `recoveryTimes` array (add/edit/remove), toggle `finiteTraining`.
      - **For O2:** Manage `holdTimes` array, input single `recoveryTime`, toggle `finiteTraining`.
      - Select from predefined templates:
        - **CO2 Templates:** Linear reducing recovery times, Pyramid-shaped (harder in middle)
        - **O2 Templates:** Incrementally longer holds, Plateau-shaped (consistent middle)
    - Integrate this component into the existing training setup flow via `SelectTrainingTypeForTraining.tsx`.

3.  **Training Logic (`app/(routes)/training/[training-type]/page.tsx`):**

    - Update the timer logic significantly to handle different data structures based on `training.type`.
    - Implement iteration logic for `holdTimes` (O2) or `recoveryTimes` (CO2) arrays.
    - Track the current step index within the relevant array.
    - Check the `finiteTraining` flag:
      - If `true`: Automatically stop the training session after the last element in the array is completed.
      - If `false`: After reaching the end of the array, repeat the last hold/recovery pair indefinitely until manually stopped.

4.  **Integration:**

    - Update any display components (e.g., session summaries, graphs) to correctly represent O2/CO2 table data if necessary.
    - Ensure new types and data structures are handled correctly in settings persistence (`hooks/use-settings.ts`?) and potentially backend storage if applicable.

5.  **Default Settings and Data Persistence:**

    - Add default configurations for O2 and CO2 tables to `lib/default-settings.ts`.
    - Include template configurations:
      - CO2 Table templates: Linear reducing recovery, Pyramid pattern
      - O2 Table templates: Incrementally increasing holds, Plateau pattern
    - Define sensible limits for hold/recovery times based on existing application constraints.

6.  **Backward Compatibility:**
    - The changes are designed to be additive. Existing training types (`"minimal recovery"`, `"manual"`, `"adaptive recovery"`) and their data stored in the database will remain fully supported.
    - The core timer logic will use conditional checks based on `training.type` to apply either the existing logic (for old types) or the new logic (for O2/CO2 tables). Constants and behavior for existing types will not be altered.

## Implementation Steps (High-Level)

1.  Define new `TrainingType` enums in `types/Training.ts`.
2.  Define new `CO2TableDataSchema` and `O2TableDataSchema` types in `types/Training.ts` and rename `AdaptiveRecoveryTrainingSchema`.
3.  Build the `TrainingTableConfigurator` UI component (`components/training/TrainingTableConfigurator.tsx`).
4.  Modify the timer page component (`app/(routes)/training/[training-type]/page.tsx`) to handle the different data structures, iteration logic, and the `finiteTraining` flag, ensuring conditional logic preserves existing type behavior.
5.  Update the selection dialog (`components/training/SelectTrainingTypeForTraining.tsx`) to include O2/CO2 options and render the configurator.
6.  Update training type definitions (`lib/training-types.ts` or similar) and add routes for `/training/o2-table` and `/training/co2-table`.
7.  Test thoroughly, covering new types (finite/infinite modes) and verifying existing types remain unaffected.

## Open Questions/Considerations

- How should UI patterns from `shadcn/ui` be implemented for the configurator? (Table with add/remove rows for arrays seems appropriate)
- Should the `finiteTraining` flag eventually be added to the `StandardTableDataSchema` for consistency?
- How should we handle visualization of O2/CO2 tables in components like `TrainingExampleSessionGraph.tsx`?
