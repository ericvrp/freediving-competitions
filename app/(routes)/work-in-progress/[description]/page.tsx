import { WorkInProgress } from "@/components/work-in-progress";

export default function WorkInProgressPage({
  params,
}: {
  params: { description: string };
}) {
  return <WorkInProgress /*text={decodeURIComponent(params.description)}*/ />;
}
