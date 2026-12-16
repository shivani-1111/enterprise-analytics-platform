import type { Granularity } from "@/types";

const DAY_MS = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** All calendar math is done in UTC on YYYY-MM-DD strings, so results never depend on the viewer's timezone. */
export function parseISODate(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function toISODate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return toISODate(parseISODate(date) + days * DAY_MS);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function diffDays(from: string, to: string): number {
  return Math.round((parseISODate(to) - parseISODate(from)) / DAY_MS);
}

export function startOfWeek(date: string): string {
  const ms = parseISODate(date);
  const offset = (new Date(ms).getUTCDay() + 6) % 7; // Monday-based weeks
  return toISODate(ms - offset * DAY_MS);
}

export function startOfMonth(date: string): string {
  return `${date.slice(0, 8)}01`;
}

export function addMonths(date: string, months: number): string {
  const d = new Date(parseISODate(date));
  d.setUTCMonth(d.getUTCMonth() + months);
  return toISODate(d.getTime());
}

export function endOfMonth(date: string): string {
  return addDays(addMonths(startOfMonth(date), 1), -1);
}

function isValidISO(date: string): boolean {
  return ISO_DATE.test(date) && toISODate(parseISODate(date)) === date;
}

/**
 * Normalises user-supplied dates (CSV input) to YYYY-MM-DD.
 * Accepts ISO dates, ISO timestamps, MM/DD/YYYY and anything Date.parse understands.
 */
export function normalizeDateInput(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const isoPrefix = value.slice(0, 10);
  if (ISO_DATE.test(isoPrefix)) return isValidISO(isoPrefix) ? isoPrefix : null;

  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (us) {
    const iso = `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}`;
    return isValidISO(iso) ? iso : null;
  }

  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return null;
  const d = new Date(parsed);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return isValidISO(iso) ? iso : null;
}

export function formatBucketLabel(date: string, granularity: Granularity): string {
  const [y, m, d] = date.split("-").map(Number);
  if (granularity === "month") return `${MONTHS[m - 1]} '${String(y).slice(2)}`;
  return `${MONTHS[m - 1]} ${d}`;
}

export function formatDisplayDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export function formatRange(start: string, end: string): string {
  return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`;
}
