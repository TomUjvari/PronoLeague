"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { IconCheck, IconCopy } from "@/components/icons";
import { api, ApiError } from "@/lib/api";
import { plural } from "@/lib/format";
import type { League } from "@/lib/types";

function LiguesContent() {
  const router = useRouter();

  const [leagues, setLeagues] = useState<League[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const data = await api.listLeagues();
        if (!cancelled) setLeagues(data.leagues);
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
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const data = await api.createLeague({ name: newName });
      setNewName("");
      router.push(`/ligues/${data.league.id}`);
    } catch (apiError) {
      setFormError(apiError instanceof ApiError ? apiError.message : "Création impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const data = await api.joinLeague({ code: joinCode });
      setJoinCode("");
      router.push(`/ligues/${data.league.id}`);
    } catch (apiError) {
      setFormError(
        apiError instanceof ApiError ? apiError.message : "Impossible de rejoindre cette ligue.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function copyCode(league: League) {
    try {
      await navigator.clipboard.writeText(league.inviteCode);
      setCopied(league.id);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-display text-[2rem] leading-tight sm:text-[2.4rem]">Mes ligues</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-inksoft">
        Créez une ligue pour vos amis, ou rejoignez-en une avec un code d’invitation.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
        <form onSubmit={handleCreate} className="panel p-5">
          <h2 className="font-display text-[1.25rem] leading-none">Créer une ligue</h2>
          <label htmlFor="league-name" className="label mt-4">
            Nom de la ligue
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="league-name"
              type="text"
              required
              minLength={3}
              maxLength={60}
              placeholder="Les Copains du Mardi"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              className="field"
            />
            <button type="submit" disabled={busy} className="btn btn-primary shrink-0">
              Créer
            </button>
          </div>
        </form>

        <form onSubmit={handleJoin} className="panel p-5">
          <h2 className="font-display text-[1.25rem] leading-none">Rejoindre une ligue</h2>
          <label htmlFor="league-code" className="label mt-4">
            Code d’invitation
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="league-code"
              type="text"
              required
              minLength={4}
              maxLength={16}
              placeholder="K7M2QX9B"
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              className="field field-code"
            />
            <button type="submit" disabled={busy} className="btn shrink-0">
              Rejoindre
            </button>
          </div>
        </form>
      </div>

      {formError && (
        <p className="alert mt-4" role="alert">
          {formError}
        </p>
      )}

      <section className="mt-10" aria-label="Vos ligues">
        <h2 className="font-display text-[1.45rem]">Vos ligues</h2>

        {!loaded && (
          <div className="mt-4 space-y-3" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <div key={item} className="case flex items-center gap-4 p-4">
                <div className="skeleton h-11 w-11 rounded-[7px]" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-44" />
                  <div className="skeleton h-3 w-24" />
                </div>
                <div className="skeleton hidden h-8 w-36 sm:block" />
              </div>
            ))}
            <span className="sr-only">Chargement de vos ligues…</span>
          </div>
        )}

        {error && (
          <p className="alert mt-4" role="alert">
            {error}
          </p>
        )}

        {loaded && !error && leagues.length === 0 && (
          <p className="mt-4 rounded-[10px] border-2 border-dashed border-rule bg-card px-5 py-6 text-sm leading-6 text-inksoft">
            Vous n’avez encore aucune ligue. Créez-en une ci-dessus, ou demandez le code
            d’invitation à un ami.
          </p>
        )}

        {loaded && leagues.length > 0 && (
          <ul className="mt-4 grid grid-cols-1 gap-3">
            {leagues.map((league, index) => (
              <li key={league.id} className="case p-4">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <span className="num-tab h-11 w-11 text-[17px]" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/ligues/${league.id}`}
                      className="font-display text-[1.25rem] leading-tight hover:underline"
                    >
                      {league.name}
                    </Link>
                    <p className="meta mt-1">{plural(league.memberCount, "membre")}</p>
                  </div>

                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    <span className="code-slip flex items-center gap-2 px-2.5 py-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                        Code
                      </span>
                      <span className="text-[0.8125rem] font-bold tracking-[0.14em]">
                        {league.inviteCode}
                      </span>
                    </span>
                    <button type="button" onClick={() => copyCode(league)} className="btn btn-sm">
                      {copied === league.id ? (
                        <>
                          <IconCheck className="h-3.5 w-3.5" /> Copié
                        </>
                      ) : (
                        <>
                          <IconCopy className="h-3.5 w-3.5" /> Copier
                        </>
                      )}
                    </button>
                    <Link href={`/ligues/${league.id}`} className="btn btn-sm btn-primary">
                      Classement
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function LiguesPage() {
  return (
    <RequireAuth>
      <LiguesContent />
    </RequireAuth>
  );
}
