# Login Page Redesign Plan

## Goal

Enhance the visual appeal of the login page (`/auth/login`) by incorporating a static, Ghibli-style image, making it feel more consistent with the image-rich home page.

## Implementation Steps

1.  **Modify Layout (`app/(routes)/auth/login/page.tsx`):**
    - Adjust the layout to accommodate both the login form (`<Login />` component) and a new image component.
    - Use a container (e.g., `div` with Flexbox/Grid) to position the form and image appropriately (e.g., side-by-side on desktop, stacked on mobile).
2.  **Add Image Component:**
    - Integrate a `next/image` component within the modified layout.
    - Use placeholder image paths for now:
      - Landscape: `/placeholders/ghibli-landscape.png`
      - Portrait: `/placeholders/ghibli-portrait.png`
    - Implement logic (likely using CSS media queries or Tailwind's responsive variants) to display the appropriate placeholder based on screen orientation/size.
    - Add descriptive `alt` text (e.g., "Decorative Ghibli-style illustration").
3.  **Styling:**
    - Apply Tailwind CSS for layout, spacing, and potentially styling the image container (e.g., rounded corners, subtle shadow) to fit the overall design.
4.  **Placeholder Replacement:**
    - (Future) Replace the placeholder paths with actual Ghibli-style image paths once they are created and added to the `public` directory.

## Files to Modify

- `app/(routes)/auth/login/page.tsx` (Main layout adjustments and image integration)
- Possibly `components/auth/login.tsx` if minor adjustments are needed for integration, but ideally keep changes contained in the page file.
- `public/` directory (to add placeholder images, or later, the actual images)
