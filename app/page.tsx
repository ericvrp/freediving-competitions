import competitions from "./competitions.json";

export default function Home() {
  return (
    <main>
      <pre>{JSON.stringify(competitions, null, 2)}</pre>
    </main>
  );
}
