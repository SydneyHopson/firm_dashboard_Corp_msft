// src/lib/date.ts
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import isToday from "dayjs/plugin/isToday";
import isTomorrow from "dayjs/plugin/isTomorrow";
import isYesterday from "dayjs/plugin/isYesterday";
import localizedFormat from "dayjs/plugin/localizedFormat";
import customParseFormat from "dayjs/plugin/customParseFormat"; // for "YYYY-MM-DD HH:mm"
import "dayjs/locale/en";

let extended = false;
export function date() {
  if (!extended) {
    dayjs.extend(relativeTime);
    dayjs.extend(isToday);
    dayjs.extend(isTomorrow);
    dayjs.extend(isYesterday);
    dayjs.extend(localizedFormat);
    dayjs.extend(customParseFormat);
    dayjs.locale("en"); // US-style months + 12-hour LT
    extended = true;
  }
  return dayjs;
}

// Handy helpers
const d = date();
export const parseAny = (s: string) =>
  d(s, ["YYYY-MM-DD HH:mm", "YYYY-MM-DDTHH:mm", "YYYY-MM-DD", "lll", "ll"], true);

export const fmtDate = (iso: string) => parseAny(iso).format("MMM D, YYYY");       // "Oct 25, 2025"
export const fmtTime = (iso: string) => parseAny(iso).format("h:mm A");            // "2:00 PM"
export const fmtDateTime = (iso: string) => parseAny(iso).format("MMM D, YYYY h:mm A"); // "Oct 25, 2025 2:00 PM"
export const fmtWeekday = (iso: string) => parseAny(iso).format("dddd");           // "Saturday"
