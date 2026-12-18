"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";

const rules = [
  { code: "R1", text: "Un score exact rapporte 3 points." },
  { code: "R2", text: "La bonne issue (victoire, nul, défaite) sans le score exact rapporte 1 point." },
  { code: "R3", text: "Une mauvaise issue rapporte 0 point." },
  { code: "R4", text: "Un pronostic n’est accepté que strictement avant le coup d’envoi." },
  { code: "R5", text: "Un seul pronostic par match, modifiable jusqu’au coup d’envoi." },
  { code: "R6", text: "Seuls les membres d’une ligue voient son classement." },
  { code: "R7", text: "Les pronostics des autres sont visibles seulement après le coup d’envoi." },
  { code: "R8", text: "À points égaux, le joueur avec le plus de scores exacts passe devant." },
];

export default function AccueilPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/ligues");
    }
  }, [loading, user, router]);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
        Ligue de pronostics entre amis
      </p>

      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
        Pronostiquez les matchs,
        <br className="hidden sm:block" /> affrontez vos amis.
      </h1>

      <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        Créez une ligue, partagez son code d’invitation, et pronostiquez le score des matchs.
        Les points sont calculés automatiquement dès que le résultat est saisi, et chaque ligue
        a son propre classement.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {user ? (
          <Link
            href="/ligues"
            className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            Voir mes ligues
          </Link>
        ) : (
          <>
            <Link
              href="/inscription"
              className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Créer un compte
            </Link>
            <Link
              href="/connexion"
              className="rounded-xl border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              J’ai déjà un compte
            </Link>
          </>
        )}
      </div>

      <section className="mt-14">
        <h2 className="text-lg font-semibold">Comment ça marche</h2>
        <ol className="mt-4 space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
          <li>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">1.</span> Créez une ligue
            ou rejoignez celle d’un ami avec son code d’invitation.
          </li>
          <li>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">2.</span> Saisissez vos
            pronostics avant le coup d’envoi, et modifiez-les autant que vous voulez jusqu’à
            l’heure du match.
          </li>
          <li>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">3.</span> Dès que le
            résultat est saisi, vos points se calculent et le classement de votre ligue se met à
            jour.
          </li>
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold">Les règles de points</h2>
        <ul className="mt-4 divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
          {rules.map((rule) => (
            <li key={rule.code} className="flex gap-4 py-2.5">
              <span className="w-8 shrink-0 font-mono text-xs text-zinc-500">{rule.code}</span>
              <span className="text-zinc-700 dark:text-zinc-300">{rule.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
