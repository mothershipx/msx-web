import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function sentenceCase(value: string) {
  return value
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function toneForStatus(value: string) {
  if (/(ready|live|verified|completed|success)/i.test(value)) {
    return "success";
  }

  if (/(failed|danger|error|exhausted)/i.test(value)) {
    return "danger";
  }

  if (/(waiting|warning|reserved)/i.test(value)) {
    return "warning";
  }

  if (/(pending|activating|provisioning|claimed|configured|reachable)/i.test(value)) {
    return "accent";
  }

  return "neutral";
}

export function buildReturnUrl(path: string) {
  return new URL(path, window.location.origin).toString();
}
