"use client";

import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { useAuth } from "@/components/auth-provider";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, plural, scoreLabel, statusLabel } from "@/lib/format";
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
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <p className="alert max-w-xl" role="alert">
          Cette page est réservée aux administrateurs.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-[2rem] leading-tight sm:text-[2.4rem]">Administration</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-inksoft">
        Créez les matchs et saisissez les scores finaux. Les points se calculent automatiquement.
      </p>

      <section className="panel mt-7 p-5 sm:p-6">
        <h2 className="font-display text-[1.3rem]">Créer un match</h2>
        <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="competition" className="label">
              Compétition
            </label>
            <input
              id="competition"
              type="text"
              value={competition}
              onChange={(event) => setCompetition(event.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="kickoff" className="label">
              Coup d’envoi
            </label>
            <input
              id="kickoff"
              type="datetime-local"
              required
              value={kickoff}
              onChange={(event) => setKickoff(event.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="homeTeam" className="label">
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
              className="field"
            />
          </div>

          <div>
            <label htmlFor="awayTeam" className="label">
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
              className="field"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={creating} className="btn btn-primary">
              {creating ? "Création…" : "Créer le match"}
            </button>
            {createMessage && (
              <p className="text-[13px] font-semibold text-inksoft" role="status">
                {createMessage}
              </p>
            )}
          </div>
        </form>
      </section>

      <section className="mt-9">
        <h2 className="font-display text-[1.45rem]">Saisir les résultats</h2>

        {!loaded && (
          <div className="mt-4 space-y-3" aria-hidden="true">
            {[0, 1].map((item) => (
              <div key={item} className="case flex items-center gap-4 p-4">
                <div className="skeleton h-11 w-11 rounded-[7px]" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-52" />
                  <div className="skeleton h-3 w-36" />
                </div>
              </div>
            ))}
            <span className="sr-only">Chargement des matchs…</span>
          </div>
        )}
        {error && (
          <p className="alert mt-4" role="alert">
            {error}
          </p>
        )}
        {resultError && (
          <p className="alert mt-4" role="alert">
            {resultError}
          </p>
        )}

        <ul className="mt-4 space-y-3">
          {matches.map((match, index) => {
            const values = results[match.id] ?? { home: "", away: "" };
            const isSaving = savingResult === match.id;

            return (
              <li key={match.id} className="case p-4">
                <div className="flex flex-wrap items-start gap-3 sm:gap-4">
                  <span className="num-tab h-11 w-11 text-[17px]" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="meta">
                        {match.competition ? `${match.competition} — ` : ""}
                        {formatDateTime(match.kickoffAt)}
                      </span>
                      <span className="rounded-[3px] border-[1.5px] border-rule bg-paper px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-muted">
                        {statusLabel(match.status)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[16px] font-bold leading-snug sm:text-[18px]">
                      {match.homeTeam} <span className="font-normal text-muted">—</span>{" "}
                      {match.awayTeam}
                    </p>
                    <p className="meta mt-1">
                      {plural(match.predictionsCount, "pronostic")} ·{" "}
                      {match.status === "finished"
                        ? `Score final : ${scoreLabel(match.homeScore ?? 0, match.awayScore ?? 0)}`
                        : "Résultat à saisir"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2.5 sm:pl-[60px]">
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
                    className="score-input"
                  />
                  <span className="font-display text-[17px]" aria-hidden="true">
                    –
                  </span>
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
                    className="score-input"
                  />
                  <button
                    type="button"
                    onClick={() => handleResult(match)}
                    disabled={isSaving}
                    className="btn btn-primary"
                  >
                    {isSaving ? "Enregistrement…" : match.status === "finished" ? "Corriger" : "Enregistrer"}
                  </button>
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
