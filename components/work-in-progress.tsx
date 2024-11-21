export const WorkInProgress = ({ text }: { text: string }) => {
  return (
    <div className="text-2xl text-center space-y-4">
      <div>{text}</div>
      <div>🛠️</div>
      <div></div>Work in Progress
    </div>
  );
};
