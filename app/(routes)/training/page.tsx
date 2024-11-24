import Link from "next/link";

const SUBPAGES = [
  // { path: "/training/interval", title: "Interval Training" },
  { path: "/training/couch", title: "Couch Training" },
];

export default function CouchTrainingPage() {
  return (
    <ul>
      {SUBPAGES.map((subpage) => (
        <li key={subpage.path} className="hover:underline">
          <Link key="subpage" href={subpage.path}>
            {subpage.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
