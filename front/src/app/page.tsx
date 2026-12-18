"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { ScoreScale } from "@/components/score-scale";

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

const steps = [
  {
    num: "01",
    title: "Créez votre ligue",
    text: "Créez une ligue ou rejoignez celle d’un ami avec son code d’invitation.",
  },
  {
    num: "02",
    title: "Remplissez la grille",
    text: "Saisissez vos pronostics avant le coup d’envoi, et modifiez-les autant que vous voulez jusqu’à l’heure du match.",
  },
  {
    num: "03",
    title: "Suivez le classement",
    text: "Dès que le résultat est saisi, vos points se calculent et le classement de votre ligue se met à jour.",
  },
];

const demoStandings = [
  { rank: 1, code: "MA", name: "Malik", exacts: 7, points: 34 },
  { rank: 2, code: "LB", name: "Léa", exacts: 6, points: 31 },
  { rank: 3, code: "TO", name: "Thomas", exacts: 5, points: 29, you: true },
];

function DemoSheet() {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="heading-tab">L’album de la ligue</span>
        <span className="rounded-[3px] border-[1.5px] border-rule bg-paper px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted">
          Exemple
        </span>
      </div>

      <div className="case mt-4 p-3">
        <div className="flex items-start gap-3">
          <span className="num-tab h-9 w-9 text-[15px]" aria-hidden="true">
            01
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="meta">Ligue 1 — sam. 19 déc. · 17:00</p>
              <span className="stamp stamp-live">Collé</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                <span className="truncate text-[14px] font-bold sm:text-[15px]">Marseille</span>
                <span
                  className="disc disc-sm-hide h-9 w-9 text-[11px]"
                  style={{ background: "#2d5a5c", color: "#f1eee4" }}
                  aria-hidden="true"
                >
                  OM
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="score-box">2</span>
                <span className="font-display text-[15px]" aria-hidden="true">
                  –
                </span>
                <span className="score-box">1</span>
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className="disc disc-sm-hide h-9 w-9 text-[11px]"
                  style={{ background: "#4c5760", color: "#f1eee4" }}
                  aria-hidden="true"
                >
                  OL
                </span>
                <span className="truncate text-[14px] font-bold sm:text-[15px]">Lyon</span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <div className="rail w-28" aria-hidden="true">
                <i style={{ width: "34%" }} />
              </div>
              <span className="text-[11px] font-semibold text-muted">Reste 24 h</span>
            </div>
          </div>
        </div>
      </div>

      <div className="case mt-2.5 p-3">
        <div className="flex items-start gap-3">
          <span className="num-tab h-9 w-9 text-[15px]" aria-hidden="true">
            02
          </span>
          <div className="min-w-0 flex-1">
            <p className="meta">Ligue 1 — sam. 19 déc. · 21:00</p>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                <span className="truncate text-[14px] font-bold sm:text-[15px]">Paris SG</span>
                <span
                  className="disc disc-sm-hide h-9 w-9 text-[11px]"
                  style={{ background: "#2b3f58", color: "#f1eee4" }}
                  aria-hidden="true"
                >
                  PSG
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="score-box void">–</span>
                <span className="font-display text-[15px]" aria-hidden="true">
                  –
                </span>
                <span className="score-box void">–</span>
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className="disc disc-sm-hide h-9 w-9 text-[11px]"
                  style={{ background: "#b08a45", color: "#1c211e" }}
                  aria-hidden="true"
                >
                  FCN
                </span>
                <span className="truncate text-[14px] font-bold sm:text-[15px]">Nantes</span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <div className="rail w-28" aria-hidden="true">
                <i style={{ width: "39%" }} />
              </div>
              <span className="text-[11px] font-semibold text-muted">Reste 28 h</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 border-t-2 border-ink pt-3">
        <p className="meta">Classement · Les Copains du Mardi</p>
        <ul className="mt-2 space-y-1.5">
          {demoStandings.map((row) => (
            <li
              key={row.rank}
              className={`flex items-center gap-2.5 rounded-[7px] px-2 py-1.5 ${
                row.you ? "bg-blue-tint" : row.rank === 1 ? "leader-row" : "bg-paper"
              }`}
            >
              <span className={`num-tab h-7 w-7 text-[13px] ${row.rank === 1 ? "" : "light"}`}>
                {row.rank}
              </span>
              <span
                className="disc h-7 w-7 bg-card text-[11px] text-ink"
                aria-hidden="true"
              >
                {row.code}
              </span>
              <span className="flex-1 text-sm font-semibold">
                {row.name}
                {row.you && (
                  <span className="ml-2 rounded-[3px] border-[1.5px] border-ink bg-ink px-1.5 py-px text-[11px] font-extrabold uppercase tracking-[0.06em] text-paper">
                    vous
                  </span>
                )}
              </span>
              <span className="text-[11px] text-inksoft">{row.exacts} exacts</span>
              <span className="w-8 text-right font-display text-[1.05rem] leading-none">
                {row.points}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function AccueilPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/ligues");
    }
  }, [loading, user, router]);

  return (
    <div className="flex flex-1 flex-col">
      <section className="border-b-2 border-ink">
        <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
          <h1 className="font-display text-[2.5rem] leading-[1.05] tracking-[-0.01em] text-balance sm:text-[3.1rem] lg:text-[3.55rem]">
            Pronostiquez les matchs, affrontez vos amis.
          </h1>
          <div className="mt-8 grid grid-cols-1 gap-9 lg:mt-10 lg:grid-cols-[1fr_0.95fr] lg:items-start lg:gap-14">
            <div>
              <p className="max-w-xl text-[1.0625rem] leading-8 text-inksoft">
                Créez une ligue, partagez son code d’invitation, et pronostiquez le score des
                matchs. Les points se calculent automatiquement dès que le résultat est saisi, et
                chaque ligue a son propre classement.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {user ? (
                  <Link href="/ligues" className="btn btn-primary">
                    Voir mes ligues
                  </Link>
                ) : (
                  <>
                    <Link href="/inscription" className="btn btn-primary">
                      Créer un compte
                    </Link>
                    <Link href="/connexion" className="btn">
                      J’ai déjà un compte
                    </Link>
                  </>
                )}
              </div>
              <ScoreScale className="mt-8 max-w-sm" />
            </div>

            <DemoSheet />
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[2rem] leading-tight sm:text-[2.4rem]">
              Comment ça marche
            </h2>
            <p className="max-w-sm text-sm leading-6 text-inksoft">
              Trois étapes, et tout se joue avant le coup d’envoi.
            </p>
          </div>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <li key={step.num} className="panel p-5">
                <div className="flex items-center gap-3">
                  <span className="num-tab h-10 w-10 text-[16px]" aria-hidden="true">
                    {step.num}
                  </span>
                  <h3 className="font-display text-[1.2rem] leading-tight">{step.title}</h3>
                </div>
                <p className="mt-3 text-[0.9375rem] leading-7 text-inksoft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-9 px-4 py-14 sm:px-6 lg:grid-cols-[0.85fr_1.35fr] lg:gap-14 lg:py-16">
          <div>
            <h2 className="font-display text-[2rem] leading-tight sm:text-[2.4rem]">
              Les règles de points
            </h2>
            <p className="mt-4 max-w-md text-[0.9375rem] leading-7 text-inksoft">
              Un score exact rapporte 3 points, la bonne issue sans le score exact en rapporte 1,
              une mauvaise issue 0. À points égaux, le plus grand nombre de scores exacts départage.
            </p>
            <ScoreScale className="mt-6 max-w-sm" />
          </div>
          <div className="panel p-5 sm:p-7">
            <h3 className="font-display text-[1.3rem]">Le règlement complet</h3>
            <ol className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {rules.map((rule) => (
                <li
                  key={rule.code}
                  className="flex gap-3 border-b border-rule py-3 sm:[&:nth-last-child(2)]:border-0 sm:last:border-0"
                >
                  <span className="num-tab light h-7 w-7 text-[11px]" aria-hidden="true">
                    {rule.code}
                  </span>
                  <span className="text-[0.8125rem] leading-6 text-inksoft">{rule.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-blue">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-14">
          <div>
            <h2 className="font-display text-balance text-[1.9rem] leading-tight text-paper sm:text-[2.4rem]">
              Le week-end commence par une grille.
            </h2>
            <p className="mt-3 max-w-xl text-[0.9375rem] leading-7 text-paper/80">
              Créez votre ligue, partagez son code, et que le meilleur gagne.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <Link href="/ligues" className="btn btn-paper">
                Voir mes ligues
              </Link>
            ) : (
              <>
                <Link href="/inscription" className="btn btn-paper">
                  Créer un compte
                </Link>
                <Link href="/connexion" className="btn btn-outline-paper">
                  J’ai déjà un compte
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
