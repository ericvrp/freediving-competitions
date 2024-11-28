import packageJson from "../../../package.json";

export default function ChangelogPage() {
  return <>Current version: {packageJson.version}</>;
}
