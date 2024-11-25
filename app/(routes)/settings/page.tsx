import { WorkInProgress } from "@/components/work-in-progress";
import settings from "@/lib/settings";

export default function SettingsPage() {
  return (
    <>
      <WorkInProgress />
      <br />
      <pre>{JSON.stringify(settings, null, 2)}</pre>
    </>
  );
}
