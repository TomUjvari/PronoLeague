"use client";

import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { MatchCard } from "@/components/match-card";
import { api, ApiError } from "@/lib/api";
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

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Matchs</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Pronostiquez avant le coup d’envoi. Une fois le match commencé, les pronostics de tous les
        joueurs sont visibles.
      </p>

      <div className="mt-6 inline-flex rounded-xl border border-zinc-200 p-1 text-sm dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setScope("upcoming")}
          className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
            scope === "upcoming"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          }`}
        >
          À venir
        </button>
        <button
          type="button"
          onClick={() => setScope("finished")}
          className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
            scope === "finished"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          }`}
        >
          Résultats
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {loading && <p className="text-sm text-zinc-500">Chargement…</p>}
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {!loading && !error && matches.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
            {scope === "upcoming"
              ? "Aucun match à venir pour le moment."
              : "Aucun résultat disponible pour le moment."}
          </p>
        )}

        {!loading &&
          matches.map((match) => <MatchCard key={match.id} match={match} onUpdated={handleUpdated} />)}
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
