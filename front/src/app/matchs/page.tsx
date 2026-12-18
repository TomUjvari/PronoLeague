"use client";

import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { MatchCard } from "@/components/match-card";
import { ScoreScale } from "@/components/score-scale";
import { api, ApiError } from "@/lib/api";
import { plural } from "@/lib/format";
import type { Match } from "@/lib/types";

type Scope = "upcoming" | "finished";

function MatchsContent() {
  const [scope, setScope] = useState<Scope>("upcoming");
  const [matches, setMatches] = useState<Match[]>([]);
  const [loadedScope, setLoadedScope] = useState<Scope | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const data = await api.listMatches(scope);
        if (cancelled) return;
        setMatches(data.matches);
        setError(null);
        setLoadedScope(scope);
      } catch (apiError) {
        if (!cancelled) {
          setError(apiError instanceof ApiError ? apiError.message : "Chargement impossible.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [scope]);

  function handleUpdated(updated: Match) {
    setMatches((current) => current.map((match) => (match.id === updated.id ? updated : match)));
  }

  const loading = loadedScope !== scope;
  const filled = matches.filter((match) => match.myPrediction).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2rem] leading-tight sm:text-[2.4rem]">Matchs</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-inksoft">
            Pronostiquez avant le coup d’envoi. Une fois le match commencé, les pronostics de tous
            les joueurs sont visibles.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrer les matchs"
          className="inline-flex rounded-[9px] border-2 border-ink bg-card p-1"
        >
          <button
            type="button"
            aria-pressed={scope === "upcoming"}
            onClick={() => setScope("upcoming")}
            className={`rounded-[6px] px-4 py-2 text-[0.75rem] font-bold uppercase tracking-[0.07em] transition-colors ${
              scope === "upcoming" ? "bg-blue text-paper" : "text-muted hover:text-ink"
            }`}
          >
            À venir
          </button>
          <button
            type="button"
            aria-pressed={scope === "finished"}
            onClick={() => setScope("finished")}
            className={`rounded-[6px] px-4 py-2 text-[0.75rem] font-bold uppercase tracking-[0.07em] transition-colors ${
              scope === "finished" ? "bg-blue text-paper" : "text-muted hover:text-ink"
            }`}
          >
            Résultats
          </button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <section>
          {loading && (
            <div className="space-y-3" aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <div key={item} className="case flex items-center gap-4 p-4">
                  <div className="skeleton h-11 w-11 rounded-[7px]" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-56" />
                    <div className="skeleton h-3 w-36" />
                  </div>
                  <div className="skeleton h-10 w-28" />
                </div>
              ))}
              <span className="sr-only">Chargement…</span>
            </div>
          )}

          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && matches.length === 0 && (
            <p className="rounded-[10px] border-2 border-dashed border-rule bg-card px-5 py-6 text-sm leading-6 text-inksoft">
              {scope === "upcoming"
                ? "Aucun match à venir pour le moment."
                : "Aucun résultat disponible pour le moment."}
            </p>
          )}

          {!loading && !error && matches.length > 0 && scope === "upcoming" && (
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="rail min-w-28 flex-1" aria-hidden="true">
                <i style={{ width: `${Math.round((filled / matches.length) * 100)}%` }} />
              </div>
              <p className="text-[13px] font-semibold text-inksoft">
                {filled} {filled > 1 ? "pronostics enregistrés" : "pronostic enregistré"} sur{" "}
                {plural(matches.length, "match")}
              </p>
            </div>
          )}

          {!loading && (
            <div className="space-y-3">
              {matches.map((match, index) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  index={index + 1}
                  onUpdated={handleUpdated}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="panel p-4 sm:p-5">
            <h2 className="font-display text-[1.15rem] leading-none">Barème</h2>
            <ScoreScale className="mt-3" />
          </div>
          <div className="panel p-4 sm:p-5">
            <h2 className="font-display text-[1.15rem] leading-none">Rappel</h2>
            <p className="mt-3 text-[13px] leading-6 text-inksoft">
              Un seul pronostic par match, modifiable jusqu’au coup d’envoi. Les pronostics des
              autres joueurs deviennent visibles dès le coup d’envoi.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function MatchsPage() {
  return (
    <RequireAuth>
      <MatchsContent />
    </RequireAuth>
  );
}
