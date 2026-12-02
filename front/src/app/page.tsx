import { APP_NAME } from "@/lib/env";
import { ApiStatus } from "@/components/api-status";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
        Monorepo skeleton
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">{APP_NAME}</h1>
      <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        Next.js front end and NestJS API in one repo. Replace this page once the
        product spec lands.
      </p>
      <ApiStatus />
    </main>
  );
}
