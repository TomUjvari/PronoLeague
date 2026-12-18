"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, pointsLabel, scoreLabel, statusClasses, statusLabel } from "@/lib/format";
import type { Match, PublicPrediction } from "@/lib/types";

interface MatchCardProps {
  match: Match;
  onUpdated?: (match: Match) => void;
  showPredictionForm?: boolean;
}

export function MatchCard({ match, onUpdated, showPredictionForm = true }: MatchCardProps) {
  const [homeScore, setHomeScore] = useState(match.myPrediction?.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.myPrediction?.awayScore ?? 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [predictions, setPredictions] = useState<PublicPrediction[] | null>(null);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const [predictionsError, setPredictionsError] = useState<string | null>(null);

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

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
        <span>
          {match.competition ? `${match.competition} · ` : ""}
          {formatDateTime(match.kickoffAt)}
        </span>
        <span className={`rounded-full px-2 py-0.5 font-medium ${statusClasses(match.status)}`}>
          {statusLabel(match.status)}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="flex-1 text-right text-sm font-medium sm:text-base">{match.homeTeam}</p>

        {finished ? (
          <p className="rounded-lg bg-zinc-900 px-3 py-1 text-base font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
            {scoreLabel(match.homeScore ?? 0, match.awayScore ?? 0)}
          </p>
        ) : (
          <span className="text-xs text-zinc-400">vs</span>
        )}

        <p className="flex-1 text-sm font-medium sm:text-base">{match.awayTeam}</p>
      </div>

      {match.predictionOpen && showPredictionForm && (
        <form
          onSubmit={handleSave}
          className="mt-4 flex flex-wrap items-end gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-900"
        >
          <div>
            <label className="block text-xs text-zinc-500" htmlFor={`home-${match.id}`}>
              Score {match.homeTeam}
            </label>
            <input
              id={`home-${match.id}`}
              type="number"
              min={0}
              max={99}
              value={homeScore}
              onChange={(event) => setHomeScore(Number(event.target.value))}
              className="mt-1 w-16 rounded-lg border border-zinc-300 px-2 py-1 text-center dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-500" htmlFor={`away-${match.id}`}>
              Score {match.awayTeam}
            </label>
            <input
              id={`away-${match.id}`}
              type="number"
              min={0}
              max={99}
              value={awayScore}
              onChange={(event) => setAwayScore(Number(event.target.value))}
              className="mt-1 w-16 rounded-lg border border-zinc-300 px-2 py-1 text-center dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? "Enregistrement…" : match.myPrediction ? "Modifier" : "Pronostiquer"}
          </button>

          {match.myPrediction && (
            <span className="text-xs text-zinc-500">
              Votre pronostic : {scoreLabel(match.myPrediction.homeScore, match.myPrediction.awayScore)}
            </span>
          )}
        </form>
      )}

      {!match.predictionOpen && (
        <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-zinc-500">
              {match.myPrediction
                ? `Votre pronostic : ${scoreLabel(match.myPrediction.homeScore, match.myPrediction.awayScore)} · ${pointsLabel(match.myPrediction.points)}`
                : "Vous n’avez pas pronostiqué ce match."}
            </span>

            <button
              type="button"
              onClick={togglePredictions}
              disabled={loadingPredictions}
              className="rounded-lg border border-zinc-300 px-2.5 py-1 font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              {predictions ? "Masquer" : "Voir les pronostics"}
              {match.predictionsCount > 0 ? ` (${match.predictionsCount})` : ""}
            </button>
          </div>

          {predictionsError && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">{predictionsError}</p>
          )}

          {predictions && (
            <ul className="mt-2 divide-y divide-zinc-100 text-sm dark:divide-zinc-900">
              {predictions.length === 0 && (
                <li className="py-2 text-xs text-zinc-500">Aucun pronostic enregistré.</li>
              )}
              {predictions.map((prediction) => (
                <li key={prediction.userId} className="flex items-center justify-between py-1.5">
                  <span>{prediction.name}</span>
                  <span className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
                    <span className="font-mono">
                      {scoreLabel(prediction.homeScore, prediction.awayScore)}
                    </span>
                    <span className="text-xs">{pointsLabel(prediction.points)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {saved && (
        <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">Pronostic enregistré.</p>
      )}
      {error && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </article>
  );
}
