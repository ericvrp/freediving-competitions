/**
 * Footer component displaying copyright information and external links
 * Renders at the bottom of every page
 * Uses sticky positioning to ensure visibility
 */

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto p-2 text-center text-sm text-muted-foreground">
      <div className="space-x-2">
        <span>Related Sites:</span>
        <a
          href="https://freedivingrecords.be-water.nl"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline hover:text-foreground"
        >
          National Freediving Records (NL)
        </a>
        <span>|</span>
        <a
          href="https://freedivingranking.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline hover:text-foreground"
        >
          Freediving Ranking
        </a>
      </div>
      <div className="--mb-2">
        © {currentYear}{" "}
        <a
          href="mailto:info@be-water.nl"
          className="hover:underline hover:text-foreground"
        >
          Eric van Riet Paap
        </a>
      </div>
    </footer>
  );
}
