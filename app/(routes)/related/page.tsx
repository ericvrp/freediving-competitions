const EXTERNALPAGES = [
  {
    path: "https://freedivingutrecht.nl",
    title: "Freediving Utrecht",
  },
  { path: "https://dfa.nu", title: "Dutch Freediving Association" },
  {
    path: "https://freedivingrecords.be-water.nl",
    title: " National Freediving Records (NL)",
  },
  { path: "https://freedivingranking.com", title: "Freediving Ranking" },
  { path: "https://www.aidainternational.org", title: "AIDA International" },
  { path: "https://www.cmas.org/freediving", title: "CMAS Freediving" },
];

export default function RelatedSitesPage() {
  return (
    <ul className="space-y-2">
      {EXTERNALPAGES.map((page) => (
        <li key={page.path} className="hover:underline">
          <a href={page.path} target="_blank" rel="noopener noreferrer">
            {page.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
