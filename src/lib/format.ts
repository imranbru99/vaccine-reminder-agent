import { isoDate, statusLabel } from "@/lib/dates";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function formatDayTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatMonth(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(date);
}

export function countLine(stats: { due: number; done: number; skipped: number }) {
  return `${stats.due} due, ${stats.done} done, ${stats.skipped} skipped. These are marks on the clinic card, not a measure of protection.`;
}

export function visitTitle(name: string, dueOn: Date, status: string) {
  return `${name} · ${formatDay(dueOn)} · ${statusLabel(status)}`;
}

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function errorText(code: string) {
  const map: Record<string, string> = {
    confirm: "Tick the confirm box before removing that record.",
    self: "You cannot delete the account you are signed in with.",
    "last-admin": "Keep at least one active admin account.",
    description: "Write a short description before saving the role.",
    email: "Enter a valid support email.",
    person: "Choose a card that is still active.",
    status: "Choose due, done, or skipped.",
    card: "That card could not be found.",
  };
  return map[code] ?? "";
}

export { isoDate, statusLabel };
