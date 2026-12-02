"use client";

import { useEffect, useState } from "react";
import { API_URL, getJson } from "@/lib/api";

type Health = {
  status: string;
  app: string;
  env: string;
  uptimeSeconds: number;
};

type State =
  | { kind: "checking" }
  | { kind: "ok"; health: Health }
  | { kind: "error"; message: string };

export function ApiStatus() {
  const [state, setState] = useState<State>({ kind: "checking" });

  useEffect(() => {
    let cancelled = false;

    getJson<Health>("/health")
      .then((health) => {
        if (!cancelled) setState({ kind: "ok", health });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            kind: "error",
            message: error instanceof Error ? error.message : "Unknown error",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const tone =
    state.kind === "ok"
      ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
      : state.kind === "error"
        ? "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        : "border-zinc-300 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300";

  return (
    <div className={`rounded-xl border p-4 text-sm ${tone}`}>
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium">
          {state.kind === "ok"
            ? "API reachable"
            : state.kind === "error"
              ? "API unreachable"
              : "Checking API…"}
        </span>
        <code className="text-xs opacity-70">{API_URL}/health</code>
      </div>

      {state.kind === "ok" && (
        <p className="mt-2 text-xs opacity-80">
          {state.health.app} · {state.health.env} · up {state.health.uptimeSeconds}s
        </p>
      )}

      {state.kind === "error" && (
        <p className="mt-2 text-xs opacity-80">
          {state.message} — is the back end running on :3001?
        </p>
      )}
    </div>
  );
}
