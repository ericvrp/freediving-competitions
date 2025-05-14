// Converts a DateTime string to a locale time string without seconds
export const DateTimeStringtoLocaleTimeStringWithoutSeconds = (
  datetime: string
) => {
  return DateTimetoLocaleTimeStringWithoutSeconds(new Date(datetime));
};

export const DateTimetoLocaleTimeStringWithoutSeconds = (datetime: Date) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric", // will be 12-hour format in US, 24-hour in many other locales
    minute: "numeric",
    // second: 'numeric'
  };

  return datetime.toLocaleTimeString(undefined, options);
};

// Converts a DateTime string to a time string without seconds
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

//
