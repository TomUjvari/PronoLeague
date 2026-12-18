import type { MatchStatus } from "./types";

const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const longDateFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function formatLongDateTime(iso: string): string {
  return longDateFormatter.format(new Date(iso));
}

export function statusLabel(status: MatchStatus): string {
  switch (status) {
    case "finished":
      return "Terminé";
    case "live":
      return "En cours";
    default:
      return "À venir";
  }
}

export function statusClasses(status: MatchStatus): string {
  switch (status) {
    case "finished":
      return "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
    case "live":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200";
    default:
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200";
  }
}

export function scoreLabel(home: number, away: number): string {
  return `${home} – ${away}`;
}

export function pointsLabel(points: number | null): string {
  if (points === null) return "En attente du résultat";
  return `${points} ${points > 1 ? "points" : "point"}`;
}
