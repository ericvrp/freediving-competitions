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
// when no date is supplied today is assumed.
// Preserve seconds when supplied.
//
export const parseScheduleDateTime = (input: string): Date => {
  // 24-hour time-only patterns (HH:MM or HH:MM:SS)
  const time24Pattern = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

  // 12-hour time with AM/PM (h:MM AM/PM or h:MM:SS AM/PM)
  const time12Pattern = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s?(AM|PM|am|pm)$/;

  // Check if input is 12-hour time with AM/PM
  const time12Match = input.match(time12Pattern);

  if (time12Match) {
    const hours = parseInt(time12Match[1]);
    const minutes = parseInt(time12Match[2]);
    const ampm = time12Match[4].toUpperCase();

    const seconds = Number(time12Match[3] ?? 0);

    // Validate input
    if (hours < 1 || hours > 12 || minutes > 59 || seconds > 59) {
      throw new Error(`Invalid 12-hour time format in ${input}`);
    }

    // Convert to 24-hour format
    let hours24 = hours;
    if (ampm === "AM" && hours === 12) {
      hours24 = 0; // 12:XX AM = 00:XX
    } else if (ampm === "PM" && hours !== 12) {
      hours24 = hours + 12; // X:XX PM = (X+12):XX
    }

    // Create a new date with today's date but specified time
    const today = new Date();
    const result = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      hours24,
      minutes,
      seconds,
      0
    );

    return result;
  }

  // Check if input is 24-hour time-only
  const time24Match = input.match(time24Pattern);

  if (time24Match) {
    const hours = parseInt(time24Match[1]);
    const minutes = parseInt(time24Match[2]);

    const seconds = Number(time24Match[3] ?? 0);

    // Validate hours and minutes
    if (hours > 23 || minutes > 59 || seconds > 59) {
      throw new Error(`Invalid 24-hour time format in ${input}`);
    }

    // Create a new date with today's date but specified time
    const today = new Date();
    const result = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      hours,
      minutes,
      seconds,
      0
    );

    return result;
  }

  // It's a full date-time string, parse it normally
  // examples: 2023-10-01T12:00:00, 2023-10-01 12:00:00
  const result = new Date(input);

  // Check if the date is valid
  if (isNaN(result.getTime())) {
    throw new Error(`Invalid date/time format in ${input}`);
  }

  return result;
};

//
