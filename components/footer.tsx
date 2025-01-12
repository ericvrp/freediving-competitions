/**
 * Footer component displaying copyright information and external links
 * Renders at the bottom of every page
 * Uses sticky positioning to ensure visibility
 */

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto p-2 text-center text-sm text-muted-foreground border-t">
      <a
        href="mailto:info@be-water.nl"
        className="hover:text-foreground --p-10"
      >
        © {currentYear} BeWater (Eric van Riet Paap)
      </a>
    </footer>
  );
}
