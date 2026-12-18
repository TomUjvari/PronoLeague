"use client";

import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { useAuth } from "@/components/auth-provider";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, scoreLabel } from "@/lib/format";
import type { Match } from "@/lib/types";

interface ResultDraft {
  home: string;
  away: string;
}

function AdminContent() {
  const { user } = useAuth();
  const isAdmin = Boolean(user?.isAdmin);

  const [matches, setMatches] = useState<Match[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [competition, setCompetition] = useState("Ligue 1");
  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [kickoff, setKickoff] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState<string | null>(null);

  const [results, setResults] = useState<Record<number, ResultDraft>>({});
  const [savingResult, setSavingResult] = useState<number | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    void (async () => {
      try {
        const data = await api.listMatches("all");
        if (!cancelled) {
          setMatches(data.matches);
          setError(null);
        }
      } catch (apiError) {
        if (!cancelled) {
          setError(apiError instanceof ApiError ? apiError.message : "Chargement impossible.");
        }
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, reloadToken]);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    setCreateMessage(null);
    try {
      await api.createMatch({
        competition: competition.trim() || undefined,
        homeTeam: homeTeam.trim(),
        awayTeam: awayTeam.trim(),
        kickoffAt: new Date(kickoff).toISOString(),
      });
      setHomeTeam("");
      setAwayTeam("");
      setKickoff("");
      setCreateMessage("Match créé.");
      setReloadToken((token) => token + 1);
    } catch (apiError) {
      setCreateMessage(apiError instanceof ApiError ? apiError.message : "Création impossible.");
    } finally {
      setCreating(false);
    }
  }

  async function handleResult(match: Match) {
    const values = results[match.id] ?? { home: "", away: "" };
    if (values.home === "" || values.away === "") {
      setResultError("Saisissez deux scores entiers.");
      return;
    }

    const homeScore = Number(values.home);
    const awayScore = Number(values.away);
    if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore)) {
      setResultError("Saisissez deux scores entiers.");
      return;
    }

    setSavingResult(match.id);
    setResultError(null);
    try {
      const data = await api.setResult(match.id, { homeScore, awayScore });
      setMatches((current) => current.map((item) => (item.id === data.match.id ? data.match : item)));
    } catch (apiError) {
      setResultError(apiError instanceof ApiError ? apiError.message : "Enregistrement impossible.");
    } finally {
      setSavingResult(null);
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-12">
        <p className="text-sm text-red-600 dark:text-red-400">
          Cette page est réservée aux administrateurs.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Administration</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Créez les matchs et saisissez les scores finaux. Les points se calculent automatiquement.
      </p>

      <section className="mt-8 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">Créer un match</h2>
        <form onSubmit={handleCreate} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="competition" className="block text-xs text-zinc-500">
              Compétition
            </label>
            <input
              id="competition"
              type="text"
              value={competition}
              onChange={(event) => setCompetition(event.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label htmlFor="kickoff" className="block text-xs text-zinc-500">
              Coup d’envoi
            </label>
            <input
              id="kickoff"
              type="datetime-local"
              required
              value={kickoff}
              onChange={(event) => setKickoff(event.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label htmlFor="homeTeam" className="block text-xs text-zinc-500">
              Équipe à domicile
            </label>
            <input
              id="homeTeam"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={homeTeam}
              onChange={(event) => setHomeTeam(event.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label htmlFor="awayTeam" className="block text-xs text-zinc-500">
              Équipe à l’extérieur
            </label>
            <input
              id="awayTeam"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={awayTeam}
              onChange={(event) => setAwayTeam(event.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {creating ? "Création…" : "Créer le match"}
            </button>
            {createMessage && <span className="ml-3 text-xs text-zinc-500">{createMessage}</span>}
          </div>
        </form>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Saisir les résultats</h2>

        {!loaded && <p className="mt-3 text-sm text-zinc-500">Chargement des matchs…</p>}
        {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
        {resultError && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{resultError}</p>}

        <ul className="mt-3 space-y-3">
          {matches.map((match) => {
            const values = results[match.id] ?? { home: "", away: "" };
            const isSaving = savingResult === match.id;

            return (
              <li
                key={match.id}
                className="rounded-2xl border border-zinc-200 p-4 text-sm dark:border-zinc-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>
                    {match.competition ? `${match.competition} · ` : ""}
                    {formatDateTime(match.kickoffAt)}
                  </span>
                  <span>
                    {match.status === "finished"
                      ? `Score final : ${scoreLabel(match.homeScore ?? 0, match.awayScore ?? 0)}`
                      : match.status === "live"
                        ? "En cours"
                        : "À venir"}
                  </span>
                </div>

                <p className="mt-2 font-medium">
                  {match.homeTeam} — {match.awayTeam}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={99}
                    aria-label={`Score final ${match.homeTeam}`}
                    placeholder={match.homeScore !== null ? String(match.homeScore) : "0"}
                    value={values.home}
                    onChange={(event) =>
                      setResults((current) => ({
                        ...current,
                        [match.id]: { ...values, home: event.target.value },
                      }))
                    }
                    className="w-16 rounded-lg border border-zinc-300 px-2 py-1 text-center dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <span className="text-zinc-400">—</span>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    aria-label={`Score final ${match.awayTeam}`}
                    placeholder={match.awayScore !== null ? String(match.awayScore) : "0"}
                    value={values.away}
                    onChange={(event) =>
                      setResults((current) => ({
                        ...current,
                        [match.id]: { ...values, away: event.target.value },
                      }))
                    }
                    className="w-16 rounded-lg border border-zinc-300 px-2 py-1 text-center dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => handleResult(match)}
                    disabled={isSaving}
                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {isSaving ? "Enregistrement…" : match.status === "finished" ? "Corriger" : "Enregistrer"}
                  </button>
                  <span className="text-xs text-zinc-500">
                    {match.predictionsCount} pronostic{match.predictionsCount > 1 ? "s" : ""}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RequireAuth>
      <AdminContent />
    </RequireAuth>
  );
}
