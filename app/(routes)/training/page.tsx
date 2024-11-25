import Link from "next/link";

const SUBPAGES = [
  // { path: "/training/interval", title: "Interval Training" },
  {
    path: "/training/adaptive",
    title:
      "Adaptive Recovery Training - perfect for drywalks and breathholds on your couch!",
  },
];

export default function TrainingPage() {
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
