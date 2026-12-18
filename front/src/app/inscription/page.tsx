"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { ApiError } from "@/lib/api";

export default function InscriptionPage() {
  const { user, loading, register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/ligues");
    }
  }, [loading, user, router]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register(name, email, password);
      router.push("/ligues");
    } catch (apiError) {
      setError(apiError instanceof ApiError ? apiError.message : "Inscription impossible.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:py-16">
      <div className="panel p-6 sm:p-8">
        <h1 className="font-display text-[2rem] leading-tight">Créer un compte</h1>
        <p className="mt-2 text-sm leading-6 text-inksoft">
          Quelques secondes suffisent pour rejoindre une ligue.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="name" className="label">
              Pseudo
            </label>
            <input
              id="name"
              type="text"
              autoComplete="nickname"
              required
              minLength={2}
              maxLength={40}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="email" className="label">
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="password" className="label">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field"
            />
            <p className="mt-1.5 text-xs text-muted">8 caractères minimum.</p>
          </div>

          {error && (
            <p role="alert" className="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 border-t border-rule pt-4 text-sm text-inksoft">
          Déjà inscrit ?{" "}
          <Link href="/connexion" className="link">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
