"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { MatchCard } from "@/components/match-card";
import { StandingsTable } from "@/components/standings-table";
import { useAuth } from "@/components/auth-provider";
import { api, ApiError } from "@/lib/api";
import type { League, Match, StandingRow } from "@/lib/types";

function LeagueContent() {
  const params = useParams<{ id: string }>();
  const leagueId = Number(params.id);
  const { user } = useAuth();

  const [league, setLeague] = useState<League | null>(null);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const [standingsData, matchesData] = await Promise.all([
          api.getStandings(leagueId),
          api.listMatches("upcoming"),
        ]);
        if (cancelled) return;
        setLeague(standingsData.league);
        setStandings(standingsData.standings);
        setMatches(matchesData.matches);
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
  }, [leagueId]);

  function handleMatchUpdated(updated: Match) {
    setMatches((current) => current.map((match) => (match.id === updated.id ? updated : match)));
  }

  async function copyCode() {
    if (!league) return;
    try {
      await navigator.clipboard.writeText(league.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (!loaded) {
    return (
      <p className="mx-auto w-full max-w-3xl px-5 py-12 text-sm text-zinc-500">
        Chargement de la ligue…
      </p>
    );
  }

  if (error || !league) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-12">
        <p className="text-sm text-red-600 dark:text-red-400">{error ?? "Ligue introuvable."}</p>
        <Link
          href="/ligues"
          className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Retour à mes ligues
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <Link href="/ligues" className="text-sm text-zinc-500 hover:underline">
        ← Mes ligues
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{league.name}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {league.memberCount} {league.memberCount > 1 ? "membres" : "membre"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500">Code d’invitation</span>
          <span className="rounded-lg bg-zinc-100 px-2 py-1 font-mono text-sm tracking-widest dark:bg-zinc-900">
            {league.inviteCode}
          </span>
          <button
            type="button"
            onClick={copyCode}
            className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            {copied ? "Copié !" : "Copier"}
          </button>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Classement</h2>
        <div className="mt-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
          <StandingsTable standings={standings} currentUserId={user?.id} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Matchs à venir</h2>
        <div className="mt-3 space-y-3">
          {matches.length === 0 && (
            <p className="text-sm text-zinc-500">
              Aucun match à venir pour le moment. L’administrateur doit en créer.
            </p>
          )}
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} onUpdated={handleMatchUpdated} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function LeaguePage() {
  return (
    <RequireAuth>
      <LeagueContent />
    </RequireAuth>
  );
}
