"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/require-auth";
import { api, ApiError } from "@/lib/api";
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
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Mes ligues</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Créez une ligue pour vos amis, ou rejoignez-en une avec un code d’invitation.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <h2 className="text-sm font-semibold">Créer une ligue</h2>
          <input
            type="text"
            required
            minLength={3}
            maxLength={60}
            placeholder="Nom de la ligue"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            className="mt-3 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={busy}
            className="mt-3 w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            Créer
          </button>
        </form>

        <form
          onSubmit={handleJoin}
          className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <h2 className="text-sm font-semibold">Rejoindre une ligue</h2>
          <input
            type="text"
            required
            minLength={4}
            maxLength={16}
            placeholder="Code d’invitation"
            value={joinCode}
            onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
            className="mt-3 w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm uppercase dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={busy}
            className="mt-3 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Rejoindre
          </button>
        </form>
      </div>

      {formError && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{formError}</p>}

      <section className="mt-10">
        {!loaded && <p className="text-sm text-zinc-500">Chargement de vos ligues…</p>}
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {loaded && !error && leagues.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
            Vous n’avez encore aucune ligue. Créez-en une ci-dessus, ou demandez le code
            d’invitation à un ami.
          </p>
        )}

        <ul className="grid gap-3">
          {leagues.map((league) => (
            <li key={league.id} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link href={`/ligues/${league.id}`} className="font-medium hover:underline">
                    {league.name}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    {league.memberCount} {league.memberCount > 1 ? "membres" : "membre"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-zinc-100 px-2 py-1 font-mono text-xs tracking-widest dark:bg-zinc-900">
                    {league.inviteCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCode(league)}
                    className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                  >
                    {copied === league.id ? "Copié !" : "Copier"}
                  </button>
                  <Link
                    href={`/ligues/${league.id}`}
                    className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Classement
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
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
