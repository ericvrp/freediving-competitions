export const DateTimeStringtoLocaleStringWithoutSeconds = (
  datetime: string
) => {
  return DateTimetoLocaleStringWithoutSeconds(new Date(datetime));
};

export const DateTimetoLocaleStringWithoutSeconds = (datetime: Date) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric", // will be 12-hour format in US, 24-hour in many other locales
    minute: "numeric",
    // second: 'numeric'
  };

  return datetime.toLocaleString(undefined, options);
};
