"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAuth } from "./auth-provider";

/** Redirects to /connexion when the visitor has no session. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/connexion");
    }
  }, [loading, user, router]);

  if (loading) {
    return <p className="px-5 py-16 text-center text-sm text-zinc-500">Chargement…</p>;
  }

  if (!user) {
    return (
      <p className="px-5 py-16 text-center text-sm text-zinc-500">
        Redirection vers la page de connexion…
      </p>
    );
  }

  return <>{children}</>;
}
