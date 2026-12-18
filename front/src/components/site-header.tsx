"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";

const linkBase = "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors";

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

  async function handleLogout() {
    await logout();
    router.push("/connexion");
  }

  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-black/60">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-2 px-5 py-3">
        <Link href="/" className="mr-4 text-lg font-semibold tracking-tight">
          Prono<span className="text-emerald-600 dark:text-emerald-400">League</span>
        </Link>

        {user && (
          <nav className="flex flex-1 items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`${linkBase} ${
                  pathname === link.href
                    ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {!user && !loading && (
          <nav className="ml-auto flex items-center gap-2">
            <Link href="/connexion" className={`${linkBase} text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100`}>
              Connexion
            </Link>
            <Link
              href="/inscription"
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Créer un compte
            </Link>
          </nav>
        )}

        {user && (
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {user.name}
              {user.isAdmin && <span className="ml-1 text-xs text-emerald-600 dark:text-emerald-400">(admin)</span>}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Se déconnecter
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
