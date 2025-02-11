import { EMOJI } from "@/lib/constants";

export const WorkInProgress = ({
  text,
  className = "",
}: {
  text?: string;
  className?: string;
}) => {
  return (
    <div className={className}>
      {text} {EMOJI.WORK_IN_PROGRESS} Work in Progress
    </div>
  );
};
