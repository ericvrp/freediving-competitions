const RELATED = [
  {
    category: "🇳🇱 Netherlands",
    links: [
      {
        path: "https://freedivingutrecht.nl",
        title: "🏊‍♂️ Freediving Utrecht",
      },
      { path: "https://dfa.nu", title: "🇳🇱 Dutch Freediving Association" },
      {
        path: "https://freedivingrecords.be-water.nl",
        title: "🏅 National Freediving Records (NL)",
      },
    ],
  },
  {
    category: "🌍 International",
    links: [
      { path: "https://freedivingranking.com", title: "🌐 Freediving Ranking" },
    ],
  },
  {
    category: "🏛️ Federations",
    links: [
      {
        path: "https://www.aidainternational.org",
        title: "🏛️ AIDA International",
      },
      { path: "https://www.cmas.org/freediving", title: "🏛️ CMAS Freediving" },
    ],
  },
];

export default function RelatedSitesPage() {
  return (
    <ul className="space-y-12">
      {RELATED.map((related) => (
        <div key={related.category}>
          <div className="text-bold text-2xl">{related.category}</div>
          <div className="space-y-4 px-8 pt-4">
            {related.links.map((link) => (
              <li key={link.path} className="hover:underline">
                <a href={link.path} target="_blank" rel="noopener noreferrer">
                  {link.title}
                </a>
              </li>
            ))}
          </div>
        </div>
      ))}
    </ul>
  );
}
