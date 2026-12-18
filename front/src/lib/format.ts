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

const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function formatLongDateTime(iso: string): string {
  return longDateFormatter.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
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

export function scoreLabel(home: number, away: number): string {
  return `${home} – ${away}`;
}

export function pointsLabel(points: number | null): string {
  if (points === null) return "En attente du résultat";
  return `${points} ${points > 1 ? "points" : "point"}`;
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count > 1 ? many : one}`;
}

/** "Thomas" -> "TO", "Jean Michel" -> "JM". Used on sticker discs. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export interface TeamTone {
  bg: string;
  fg: string;
}

// Muted album-print tones; every pair passes 4.5:1 for the code text on the disc.
const TONES: Record<string, TeamTone> = {
  navy: { bg: "#2b3f58", fg: "#f1eee4" },
  petrol: { bg: "#2d5a5c", fg: "#f1eee4" },
  brick: { bg: "#8f4632", fg: "#f1eee4" },
  ochre: { bg: "#b08a45", fg: "#1c211e" },
  olive: { bg: "#5c6040", fg: "#f1eee4" },
  slate: { bg: "#4c5760", fg: "#f1eee4" },
  ink: { bg: "#1c211e", fg: "#f1eee4" },
};

const CLUB_CODES: Record<string, { code: string; tone: keyof typeof TONES }> = {
  marseille: { code: "OM", tone: "petrol" },
  "olympique de marseille": { code: "OM", tone: "petrol" },
  om: { code: "OM", tone: "petrol" },
  lyon: { code: "OL", tone: "slate" },
  "olympique lyonnais": { code: "OL", tone: "slate" },
  ol: { code: "OL", tone: "slate" },
  "paris sg": { code: "PSG", tone: "navy" },
  psg: { code: "PSG", tone: "navy" },
  "paris saint germain": { code: "PSG", tone: "navy" },
  nantes: { code: "FCN", tone: "ochre" },
  "fc nantes": { code: "FCN", tone: "ochre" },
  rennes: { code: "SR", tone: "brick" },
  "stade rennais": { code: "SR", tone: "brick" },
  lens: { code: "RCL", tone: "ochre" },
  "rc lens": { code: "RCL", tone: "ochre" },
  lille: { code: "LOSC", tone: "brick" },
  losc: { code: "LOSC", tone: "brick" },
  monaco: { code: "ASM", tone: "slate" },
  "as monaco": { code: "ASM", tone: "slate" },
  nice: { code: "OGCN", tone: "ink" },
  "ogc nice": { code: "OGCN", tone: "ink" },
  strasbourg: { code: "RCS", tone: "olive" },
  "rc strasbourg": { code: "RCS", tone: "olive" },
  toulouse: { code: "TFC", tone: "petrol" },
  "toulouse fc": { code: "TFC", tone: "petrol" },
  brest: { code: "SB29", tone: "brick" },
  "stade brestois": { code: "SB29", tone: "brick" },
};

const FALLBACK_TONES: Array<keyof typeof TONES> = ["petrol", "brick", "olive", "navy", "slate", "ochre"];

export function teamCode(team: string): string {
  const key = normalize(team);
  const known = CLUB_CODES[key];
  if (known) return known.code;
  const words = key
    .split(" ")
    .filter(
      (word) =>
        word.length > 1 &&
        !["de", "du", "des", "la", "le", "les", "fc", "sc", "as", "rc", "ac"].includes(word),
    );
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  const single = words[0] ?? key.replace(/\s+/g, "");
  return single.slice(0, 2).toUpperCase();
}

export function teamTone(team: string): TeamTone {
  const key = normalize(team);
  const known = CLUB_CODES[key];
  if (known) return TONES[known.tone];
  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
  }
  return TONES[FALLBACK_TONES[hash % FALLBACK_TONES.length]];
}

/** Time left before kickoff, as a hairline rail fill and a plain-French label. */
export function timeLeft(kickoffAt: string, now: number): { pct: number; label: string; urgent: boolean } {
  const ms = new Date(kickoffAt).getTime() - now;
  const pct = Math.max(0, Math.min(100, Math.round((ms / (72 * 3_600_000)) * 100)));
  if (ms <= 0) return { pct: 0, label: "Coup d’envoi donné", urgent: true };
  const minutes = Math.floor(ms / 60_000);
  const urgent = ms < 6 * 3_600_000;
  if (minutes < 60) return { pct, label: `Reste ${minutes} min`, urgent: true };
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return { pct, label: `Reste ${hours} h`, urgent };
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return { pct, label: rest ? `Reste ${days} j ${rest} h` : `Reste ${days} j`, urgent: false };
}
