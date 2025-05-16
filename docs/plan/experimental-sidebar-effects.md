# Plan: Experimental Sidebar Visual Effects

## Objective

Add subtle, slow-moving, or subtly changing visual effects relevant to freediving (e.g., caustics, water, fish, corals) that can be displayed behind content. The user should be able to select the type of effect from a dropdown, with the potential for programmatic control in the future. Initially, these effects will be tested on a dedicated experimental page before being integrated into the sidebar and potentially other areas.

## Plan Steps

1.  **Create Plan Document:** (Completed in Plan Mode)
2.  **Create Experimental Test Page:**
    - Create a new page within the `app/(experimental)/` folder (e.g., `app/(experimental)/visual-effects/page.tsx`).
    - This page will serve as a testing ground for the visual effects.
    - Include the dropdown menu for selecting the effect type directly on this page. This will bypass the need to go to settings for initial testing.
3.  **Add New Setting (Optional for initial testing):**
    - While not strictly necessary for the initial test page, the setting will be needed for integration into the main app.
    - Modify the settings definition (likely in `lib/default-settings.ts`) to include a new setting for experimental visual effects. This setting should include an option (e.g., a string or enum) to select the desired effect type from a predefined list (e.g., "None", "Caustics", "Bubbles", "Subtle Water Movement"). Selecting "None" will disable the effect.
    - Update the settings hook (`hooks/use-settings.ts`) to include this new setting.
    - Add UI controls for this setting in the settings components (likely within `components/settings/`), including a dropdown for selecting the effect type. Mark this clearly as an experimental feature.
4.  **Integrate Visual Effects Component:**
    - Create a new component (e.g., `components/visual-effects-renderer.tsx`) that will be responsible for rendering the selected visual effect.
    - This component will receive the selected effect type as a prop.
    - Integrate this component into the experimental test page (`app/(experimental)/visual-effects/page.tsx`).
    - Later, integrate this component at a higher level in the main app's component hierarchy (e.g., within a layout component or at the page level) to allow it to be applied to the entire page or a specific container `div`. The sidebar is one potential area where this effect can be displayed.
5.  **Implement Different Effect Types:**
    - Within `components/visual-effects-renderer.tsx`, use conditional logic (e.g., a `switch` statement or mapping) to render the appropriate visual effect implementation based on the selected effect type.
    - Explore and implement freediving-relevant effects like caustics, bubbles, or subtle water movement. This might involve using libraries like `three.js` for 3D rendering, or implementing custom canvas/WebGL rendering logic.
    - Ensure effects are subtle and not overly distracting, potentially using slow movement or subtle color/opacity changes.
6.  **Performance Considerations:**
    - Address potential performance impacts, especially with complex visual effects. Implement optimizations as needed (e.g., limiting complexity, frame rate control, rendering only when visible).
    - Consider adding a "reduced motion" option in the settings for users who prefer less animation.
7.  **Testing:**
    - Test selecting different effect types from the dropdown on the experimental page, including "None" to disable the effect.
    - Test the effect on different devices/browsers to check performance and rendering.
    - Once integrated into the main app, test the effect when the sidebar is open and minimized.

## Library Considerations

- `canvas-confetti`: Already installed and suitable for simpler 2D effects like confetti or snow, which could potentially be adapted for subtle background visuals.
- `three.js`: A powerful potential library for implementing more complex 3D visual effects like caustics or intricate water simulations. May require installation.
- Custom implementations: For highly specific freediving-related effects or subtle 2D animations not covered by existing libraries, custom canvas or WebGL rendering might be necessary.
- Other potential libraries: Research libraries specifically designed for rendering water effects, caustics, or subtle background animations could provide additional options.

## Implementation Notes

- Ensure the visual effect canvas/container is positioned correctly using CSS (e.g., `position: fixed` or `absolute` with appropriate z-index) to appear behind the content it is applied to.
- Manage the lifecycle of the visual effects (starting, stopping, cleaning up) based on the setting and component unmounting.
- Consider using React hooks or context for managing the effect state and settings.
- Prioritize subtlety and performance to ensure a good user experience.
- The component should be flexible enough to be placed in different parts of the component tree and potentially target different container elements.
