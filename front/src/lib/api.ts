import type { League, Match, PublicPrediction, StandingRow, User } from "./types";

// NEXT_PUBLIC_API_URL is inlined at build time (see next.config.ts).
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  json?: unknown;
  body?: BodyInit;
}

function extractMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message) && typeof message[0] === "string") return message[0];
    const error = (payload as { error?: unknown }).error;
    if (typeof error === "string") return error;
  }
  return fallback;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { json, headers, body, ...rest } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : body,
  });

  if (!response.ok) {
    let message = `Une erreur est survenue (code ${response.status}).`;
    try {
      message = extractMessage(await response.json(), message);
    } catch {
      // réponse sans corps JSON : on garde le message générique
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  // --- authentification ---
  register: (input: { email: string; name: string; password: string }) =>
    request<{ user: User }>("/auth/register", { method: "POST", json: input }),

  login: (input: { email: string; password: string }) =>
    request<{ user: User }>("/auth/login", { method: "POST", json: input }),

  logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }),

  me: () => request<{ user: User }>("/auth/me"),

  // --- ligues ---
  listLeagues: () => request<{ leagues: League[] }>("/leagues"),

  createLeague: (input: { name: string }) =>
    request<{ league: League }>("/leagues", { method: "POST", json: input }),

  joinLeague: (input: { code: string }) =>
    request<{ league: League }>("/leagues/join", { method: "POST", json: input }),

  getLeague: (id: number) => request<{ league: League }>(`/leagues/${id}`),

  getStandings: (id: number) =>
    request<{ league: League; standings: StandingRow[] }>(`/leagues/${id}/standings`),

  // --- matchs ---
  listMatches: (scope: "upcoming" | "finished" | "all" = "upcoming") =>
    request<{ matches: Match[] }>(`/matches?scope=${scope}`),

  getMatch: (id: number) => request<{ match: Match }>(`/matches/${id}`),

  savePrediction: (matchId: number, input: { homeScore: number; awayScore: number }) =>
    request<{ match: Match }>(`/matches/${matchId}/prediction`, { method: "PUT", json: input }),

  matchPredictions: (matchId: number) =>
    request<{ predictions: PublicPrediction[] }>(`/matches/${matchId}/predictions`),

  createMatch: (input: {
    competition?: string;
    homeTeam: string;
    awayTeam: string;
    kickoffAt: string;
  }) => request<{ match: Match }>("/matches", { method: "POST", json: input }),

  setResult: (matchId: number, input: { homeScore: number; awayScore: number }) =>
    request<{ match: Match }>(`/matches/${matchId}/result`, { method: "POST", json: input }),
};
