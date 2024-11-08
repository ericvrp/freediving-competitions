/**
 * Footer component displaying copyright information
 * Renders at the bottom of every page
 * Uses sticky positioning to ensure visibility
 */

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto py-6 text-center text-sm text-muted-foreground">
      © {currentYear} Eric van Riet Paap
    </footer>
  );
}
