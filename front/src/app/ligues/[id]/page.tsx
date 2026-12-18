"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { MatchCard } from "@/components/match-card";
import { StandingsTable } from "@/components/standings-table";
import { ScoreScale } from "@/components/score-scale";
import { IconArrowLeft, IconCheck, IconCopy } from "@/components/icons";
import { useAuth } from "@/components/auth-provider";
import { api, ApiError } from "@/lib/api";
import { plural } from "@/lib/format";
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
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10" aria-hidden="true">
        <div className="skeleton h-4 w-28" />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div className="skeleton h-10 w-72" />
          <div className="skeleton h-10 w-56" />
        </div>
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-3">
            <div className="skeleton h-6 w-40" />
            {[0, 1, 2].map((item) => (
              <div key={item} className="case flex items-center gap-4 p-4">
                <div className="skeleton h-11 w-11 rounded-[7px]" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-48" />
                  <div className="skeleton h-3 w-32" />
                </div>
                <div className="skeleton h-10 w-28" />
              </div>
            ))}
          </div>
          <div className="panel flex h-72 items-center justify-center p-5">
            <div className="skeleton h-full w-full opacity-50" />
          </div>
        </div>
        <span className="sr-only">Chargement de la ligue…</span>
      </div>
    );
  }

  if (error || !league) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <p className="alert max-w-xl" role="alert">
          {error ?? "Ligue introuvable."}
        </p>
        <Link href="/ligues" className="link mt-4 inline-flex items-center gap-1.5 text-sm">
          <IconArrowLeft className="h-4 w-4" /> Retour à mes ligues
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/ligues"
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-ink"
      >
        <IconArrowLeft className="h-4 w-4" /> Mes ligues
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-[2.1rem] leading-tight sm:text-[2.6rem]">{league.name}</h1>
          <p className="meta mt-2">{plural(league.memberCount, "membre")}</p>
        </div>

        <div className="code-slip flex flex-wrap items-center gap-2.5 px-3 py-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
            Code d’invitation
          </span>
          <span className="text-[1.05rem] font-bold tracking-[0.16em]">{league.inviteCode}</span>
          <button type="button" onClick={copyCode} className="btn btn-sm">
            {copied ? (
              <>
                <IconCheck className="h-3.5 w-3.5" /> Copié
              </>
            ) : (
              <>
                <IconCopy className="h-3.5 w-3.5" /> Copier
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <section className="order-2 lg:order-1">
          <h2 className="font-display text-[1.45rem]">Matchs à venir</h2>
          <div className="mt-3 space-y-3">
            {matches.length === 0 && (
              <p className="rounded-[10px] border-2 border-dashed border-rule bg-card px-5 py-6 text-sm leading-6 text-inksoft">
                Aucun match à venir pour le moment. L’administrateur doit en créer.
              </p>
            )}
            {matches.map((match, index) => (
              <MatchCard
                key={match.id}
                match={match}
                index={index + 1}
                onUpdated={handleMatchUpdated}
              />
            ))}
          </div>
        </section>

        <aside className="order-1 space-y-4 lg:order-2">
          <div className="panel p-4 sm:p-5">
            <h2 className="heading-tab">Le classement</h2>
            <div className="mt-3">
              <StandingsTable standings={standings} currentUserId={user?.id} />
            </div>
          </div>
          <div className="panel p-4 sm:p-5">
            <h2 className="font-display text-[1.15rem] leading-none">Barème</h2>
            <ScoreScale className="mt-3" />
          </div>
        </aside>
      </div>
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
