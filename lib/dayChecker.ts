import { DayType } from "@/types/DayType";

export function getDayType(date: Date = new Date()): DayType {
  const month = date.getMonth(); // 0-indexed
  const day = date.getDate();

  if (month === 11 && (day === 24 || day === 25)) {
    return "christmas";
  } else {
    return "regular";
  }
}
