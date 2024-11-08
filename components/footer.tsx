/**
 * Footer component displaying copyright information and external links
 * Renders at the bottom of every page
 * Uses sticky positioning to ensure visibility
 */

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto py-6 text-center text-sm text-muted-foreground">
      <div className="mb-2">© {currentYear} Eric van Riet Paap</div>
      <div className="space-x-2">
        <span className="text-xs">Related Sites:</span>
        <a
          href="https://freedivingrecords.be-water.nl"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          National Freediving Records (NL)
        </a>
      </div>
    </footer>
  );
}
