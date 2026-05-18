import { format, isToday, parseISO } from "date-fns";

export function formatDate(value) {
  if (!value) return "Not set";
  return format(parseISO(value), "MMM d, yyyy");
}

export function formatDateTime(value) {
  if (!value) return "Not set";
  return format(parseISO(value), "MMM d, yyyy h:mm a");
}

export function formatMoney(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
}

export function todayLabel(value) {
  if (!value) return "Not scheduled";
  const date = parseISO(value);
  return isToday(date) ? format(date, "h:mm a") : format(date, "MMM d, h:mm a");
}

export function humanize(value) {
  if (!value) return "Unknown";
  return String(value).replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
