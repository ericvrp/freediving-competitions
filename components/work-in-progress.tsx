export const WorkInProgress = ({
  text,
  className = "",
}: {
  text?: string;
  className?: string;
}) => {
  return <div className={className}>{text} 🛠️ Work in Progress</div>;
};
