import Link from "next/link";

export default function HomePage() {
  return (
    <div className="--text-2xl --text-center space-y-4">
      {/* <div>
        <Link href="/" className="hover:underline">
          All the freediving tools you love in one place!
        </Link>
      </div>

      <div>💧</div> */}

      <div>
        <Link href="/subscriptions" className="hover:underline">
          Be the first to know about upcoming freedive competitions.
        </Link>
      </div>

      <div>
        <Link href="/compday" className="hover:underline">
          Relax knowing you have planned your dive.
        </Link>
      </div>

      <div>
        <Link href="/calculator" className="hover:underline">
          What do you need to win this competition?
        </Link>
      </div>

      <div>
        <Link href="/training/couch" className="hover:underline">
          Train hard on your couch and compete with ease.
        </Link>
      </div>
    </div>
  );
}
