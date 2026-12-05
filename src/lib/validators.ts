import { isStatus, parseDay, withinCardWindow } from "@/lib/dates";

export type VisitInput = {
  name: string;
  dueOn: Date;
  status: "due" | "done" | "skipped";
  note: string;
  personId: string;
};

export function parseVisit(formData: FormData): { ok: true; data: VisitInput } | { ok: false; error: string } {
  const name = cleanText(formData.get("name"), 120);
  const dueOn = parseDay(String(formData.get("dueOn") || ""));
  const status = String(formData.get("status") || "due");
  const note = cleanText(formData.get("note"), 400);
  const personId = String(formData.get("personId") || "");
  if (name.length < 2) return { ok: false, error: "Enter the visit name the clinic wrote on the card." };
  if (!dueOn) return { ok: false, error: "Enter the due date as a calendar day." };
  if (!isStatus(status)) return { ok: false, error: "Choose due, done, or skipped." };
  if (!withinCardWindow(dueOn)) return { ok: false, error: "Keep the due date within three years of today." };
  if (personId.length < 8) return { ok: false, error: "Choose the card this visit belongs on." };
  return { ok: true, data: { name, dueOn, status, note, personId } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) return "/dashboard";
  return value;
}
