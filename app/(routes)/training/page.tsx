import Link from "next/link";

const SUBPAGES = [
  // { path: "/training/interval", title: "Interval Training" },
  { path: "/training/couch", title: "🛋️ Couch Training" },
];

export default function CouchTrainingPage() {
  return (
    <ul>
      {SUBPAGES.map((page) => (
        <li key={page.path} className="hover:underline">
          <Link href={page.path}>{page.title}</Link>
        </li>
      ))}
    </ul>
  );
}
