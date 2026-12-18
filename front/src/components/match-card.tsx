"use client";

import { useSyncExternalStore, useState } from "react";
import { api, ApiError } from "@/lib/api";
import {
  formatDateTime,
  formatTime,
  initials,
  pointsLabel,
  scoreLabel,
  statusLabel,
  teamCode,
  teamTone,
  timeLeft,
} from "@/lib/format";
import type { Match, PublicPrediction } from "@/lib/types";

interface MatchCardProps {
  match: Match;
  index?: number;
  onUpdated?: (match: Match) => void;
  showPredictionForm?: boolean;
}

/** Minute-bucket clock; null during SSR so the first paint stays stable. */
function useClock(): number | null {
  return useSyncExternalStore(
    (onChange) => {
      const timer = window.setInterval(onChange, 30_000);
      return () => window.clearInterval(timer);
    },
    () => Math.floor(Date.now() / 60_000) * 60_000,
    () => null,
  );
}

export function MatchCard({ match, index = 1, onUpdated, showPredictionForm = true }: MatchCardProps) {
  const [homeScore, setHomeScore] = useState(match.myPrediction?.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.myPrediction?.awayScore ?? 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [predictions, setPredictions] = useState<PublicPrediction[] | null>(null);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const [predictionsError, setPredictionsError] = useState<string | null>(null);

  // Client clock for the deadline rail; null during SSR so the first paint stays stable.
  const now = useClock();

  // Derive local inputs from the server snapshot during render (no effect needed).
  const [snapshot, setSnapshot] = useState({
    id: match.id,
    updatedAt: match.myPrediction?.updatedAt ?? null,
  });
  const nextUpdatedAt = match.myPrediction?.updatedAt ?? null;
  if (snapshot.id !== match.id || snapshot.updatedAt !== nextUpdatedAt) {
    setSnapshot({ id: match.id, updatedAt: nextUpdatedAt });
    setHomeScore(match.myPrediction?.homeScore ?? 0);
    setAwayScore(match.myPrediction?.awayScore ?? 0);
    setSaved(false);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const data = await api.savePrediction(match.id, { homeScore, awayScore });
      setSaved(true);
      onUpdated?.(data.match);
    } catch (apiError) {
      setError(apiError instanceof ApiError ? apiError.message : "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePredictions() {
    if (predictions) {
      setPredictions(null);
      return;
    }

    setLoadingPredictions(true);
    setPredictionsError(null);
    try {
      const data = await api.matchPredictions(match.id);
      setPredictions(data.predictions);
    } catch (apiError) {
      setPredictionsError(apiError instanceof ApiError ? apiError.message : "Chargement impossible.");
    } finally {
      setLoadingPredictions(false);
    }
  }

  const finished = match.status === "finished";
  const homeTone = teamTone(match.homeTeam);
  const awayTone = teamTone(match.awayTeam);
  const remaining = now !== null && !finished ? timeLeft(match.kickoffAt, now) : null;
  const myPoints = match.myPrediction?.points ?? null;
  const pointsClass =
    myPoints === 3 ? "font-bold text-green" : myPoints === 1 ? "font-bold text-ink" : "text-muted";

  return (
    <article className="case p-3 sm:p-4">
      <form
        onSubmit={handleSave}
        className="grid grid-cols-[36px_minmax(0,1fr)] items-start gap-x-3 sm:grid-cols-[44px_minmax(0,1fr)_auto] sm:gap-x-4"
      >
        <div
          className="num-tab h-9 w-9 text-[15px] sm:h-11 sm:w-11 sm:text-[18px]"
          aria-hidden="true"
        >
          {String(index).padStart(2, "0")}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="meta">
              {match.competition ? `${match.competition} — ` : ""}
              {formatDateTime(match.kickoffAt)}
            </span>
            {match.status === "live" && (
              <span className="rounded-[3px] border-[1.5px] border-red bg-red-tint px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-red">
                En cours
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-2 sm:gap-3">
            <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
              <span className="truncate text-[14px] font-bold sm:text-[18px]">{match.homeTeam}</span>
              <span
                className="disc disc-sm-hide h-9 w-9 text-[11px]"
                style={{ background: homeTone.bg, color: homeTone.fg }}
                aria-hidden="true"
              >
                {teamCode(match.homeTeam)}
              </span>
            </div>

            {finished ? (
              <p
                className="score-final"
                aria-label={`Score final : ${scoreLabel(match.homeScore ?? 0, match.awayScore ?? 0)}`}
              >
                {scoreLabel(match.homeScore ?? 0, match.awayScore ?? 0)}
              </p>
            ) : match.predictionOpen && showPredictionForm ? (
              <div className="flex items-center gap-1.5">
                <label htmlFor={`home-${match.id}`} className="sr-only">
                  Score {match.homeTeam}
                </label>
                <input
                  id={`home-${match.id}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99}
                  value={homeScore}
                  onChange={(event) => setHomeScore(Number(event.target.value))}
                  onFocus={(event) => event.currentTarget.select()}
                  className="score-input"
                />
                <span className="font-display text-[17px]" aria-hidden="true">
                  –
                </span>
                <label htmlFor={`away-${match.id}`} className="sr-only">
                  Score {match.awayTeam}
                </label>
                <input
                  id={`away-${match.id}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99}
                  value={awayScore}
                  onChange={(event) => setAwayScore(Number(event.target.value))}
                  onFocus={(event) => event.currentTarget.select()}
                  className="score-input"
                />
              </div>
            ) : (
              <span className="font-display text-[17px] text-muted" aria-hidden="true">
                –
              </span>
            )}

            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className="disc disc-sm-hide h-9 w-9 text-[11px]"
                style={{ background: awayTone.bg, color: awayTone.fg }}
                aria-hidden="true"
              >
                {teamCode(match.awayTeam)}
              </span>
              <span className="truncate text-[14px] font-bold sm:text-[18px]">{match.awayTeam}</span>
            </div>
          </div>

          {match.predictionOpen && remaining && (
            <div className="mt-2 flex items-center gap-2.5">
              <div className={`rail w-28 sm:w-48 ${remaining.urgent ? "urgent" : ""}`} aria-hidden="true">
                <i style={{ width: `${remaining.pct}%` }} />
              </div>
              <span
                className={`text-[11px] font-semibold ${remaining.urgent ? "text-red" : "text-muted"}`}
              >
                {remaining.label}
              </span>
            </div>
          )}
        </div>

        <div className="col-start-2 mt-2.5 flex flex-wrap items-center gap-2 sm:col-start-3 sm:mt-0 sm:flex-col sm:items-end sm:justify-center">
          {match.predictionOpen && showPredictionForm ? (
            <>
              {match.myPrediction && (
                <span className="stamp">
                  {match.myPrediction.updatedAt
                    ? `Collé à ${formatTime(match.myPrediction.updatedAt)}`
                    : "Collé"}
                </span>
              )}
              <button
                type="submit"
                disabled={saving}
                className={`btn ${match.myPrediction ? "" : "btn-primary"}`}
              >
                {saving ? "Enregistrement…" : match.myPrediction ? "Modifier" : "Enregistrer"}
              </button>
            </>
          ) : (
            !finished && (
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {statusLabel(match.status)}
              </span>
            )
          )}
        </div>
      </form>

      {saved && <p className="mt-2 sm:pl-[60px] text-xs font-semibold text-green">Pronostic enregistré.</p>}
      {error && (
        <p className="alert mt-2" role="alert">
          {error}
        </p>
      )}

      {!match.predictionOpen && (
        <div className="mt-3 border-t border-rule pt-3 sm:mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-inksoft">
              {match.myPrediction ? (
                <>
                  Votre pronostic :{" "}
                  <b className="font-bold text-ink">
                    {scoreLabel(match.myPrediction.homeScore, match.myPrediction.awayScore)}
                  </b>{" "}
                  · <span className={pointsClass}>{pointsLabel(myPoints)}</span>
                </>
              ) : (
                "Vous n’avez pas pronostiqué ce match."
              )}
            </p>

            <button
              type="button"
              onClick={togglePredictions}
              disabled={loadingPredictions}
              className="btn btn-sm btn-ghost"
            >
              {loadingPredictions ? "Chargement…" : predictions ? "Masquer" : "Voir les pronostics"}
              {match.predictionsCount > 0 ? ` (${match.predictionsCount})` : ""}
            </button>
          </div>

          {predictionsError && (
            <p className="alert mt-2" role="alert">
              {predictionsError}
            </p>
          )}

          {predictions && (
            <ul className="mt-2 divide-y divide-rule text-sm">
              {predictions.length === 0 && (
                <li className="py-2 text-xs text-muted">Aucun pronostic enregistré.</li>
              )}
              {predictions.map((prediction) => (
                <li key={prediction.userId} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="flex items-center gap-2 font-semibold">
                    <span
                      className="disc h-7 w-7 bg-blue-tint text-[11px] text-blue"
                      aria-hidden="true"
                    >
                      {initials(prediction.name)}
                    </span>
                    {prediction.name}
                  </span>
                  <span className="flex items-center gap-3 text-inksoft">
                    <span className="font-display text-[15px] text-ink">
                      {scoreLabel(prediction.homeScore, prediction.awayScore)}
                    </span>
                    <span className="w-24 text-right text-xs">{pointsLabel(prediction.points)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
