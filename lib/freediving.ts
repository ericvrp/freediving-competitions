export const timeToOfficialTop = (officialTop: string) => {
  const now = Date.now();
  const differenceInSeconds = Math.abs(
    Math.floor((new Date(officialTop).getTime() - now) / 1000)
  );

  // const hours = differenceInSeconds.getHours().toString().padStart(2, "0");
  const hours = Math.floor(differenceInSeconds / 3600).toString();
  // .padStart(2, "0");
  const minutes = Math.floor((differenceInSeconds / 60) % 60).toString();
  // .padStart(2, "0");
  const seconds = Math.floor(differenceInSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
  // return `${hours}:${minutes}:${seconds}`;
};
