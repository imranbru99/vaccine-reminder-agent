export const STATUSES = ["due", "done", "skipped"] as const;

export type VisitStatus = (typeof STATUSES)[number];

export function isStatus(value: string): value is VisitStatus {
  return (STATUSES as readonly string[]).includes(value);
}

export function statusLabel(status: string) {
  if (status === "due") return "Due";
  if (status === "done") return "Done";
  if (status === "skipped") return "Skipped";
  return status;
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function parseDay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

export function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function withinCardWindow(day: Date, now = new Date()) {
  const start = addDays(startOfDay(now), -366 * 3);
  const end = addDays(startOfDay(now), 366 * 3);
  return day >= start && day <= end;
}

export function monthGrid(anchor: Date) {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = addDays(first, -((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function shiftMonth(anchor: Date, amount: number) {
  return new Date(anchor.getFullYear(), anchor.getMonth() + amount, 1);
}

export function monthKey(anchor: Date) {
  return `${anchor.getFullYear()}-${String(anchor.getMonth() + 1).padStart(2, "0")}`;
}

export function todayInputValue(now = new Date()) {
  return isoDate(startOfDay(now));
}
