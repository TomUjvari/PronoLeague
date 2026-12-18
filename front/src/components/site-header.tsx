"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";
import { initials } from "@/lib/format";

const navBase =
  "rounded-[5px] border-2 px-3 py-2 text-[0.75rem] font-bold uppercase tracking-[0.07em] transition-colors";

export function SiteHeader() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { href: "/ligues", label: "Mes ligues" },
    { href: "/matchs", label: "Matchs" },
  ];

  if (user?.isAdmin) {
    links.push({ href: "/admin", label: "Administration" });
  }

  function isActive(href: string) {
    return pathname === href || (href === "/ligues" && pathname.startsWith("/ligues/"));
  }

  async function handleLogout() {
    await logout();
    router.push("/connexion");
  }

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-blue text-paper">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="PronoLeague, accueil"
          className="font-display text-[1.4rem] leading-none text-paper sm:text-[1.6rem]"
        >
          Prono<span className="text-gold-soft">League</span>
        </Link>

        <span className="hidden rounded border-[1.5px] border-paper/50 px-2 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-paper xl:inline-block">
          L’album de la ligue
        </span>

        {user && (
          <nav
            aria-label="Navigation principale"
            className="order-3 flex w-full items-center gap-1 border-t border-paper/20 pt-2 sm:order-none sm:ml-2 sm:w-auto sm:border-t-0 sm:pt-0"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`${navBase} ${
                  isActive(link.href)
                    ? "border-ink bg-paper text-ink"
                    : "border-transparent text-[#d8d4c6] hover:border-paper/30 hover:text-paper"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {!user && !loading && (
          <nav aria-label="Compte" className="ml-auto flex items-center gap-2">
            <Link
              href="/connexion"
              className={`${navBase} border-transparent text-[#d8d4c6] hover:border-paper/30 hover:text-paper`}
            >
              Connexion
            </Link>
            <Link href="/inscription" className="btn btn-paper">
              Créer un compte
            </Link>
          </nav>
        )}

        {user && (
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span
              className="disc h-9 w-9 border-paper bg-paper text-[0.6875rem] text-ink"
              aria-hidden="true"
            >
              {initials(user.name)}
            </span>
            <span className="hidden text-[0.8125rem] font-semibold text-paper sm:inline">
              {user.name}
              {user.isAdmin && (
                <span className="ml-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-gold-soft">
                  admin
                </span>
              )}
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-sm btn-outline-paper">
              Se déconnecter
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
