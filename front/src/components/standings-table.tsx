import type { StandingRow } from "@/lib/types";

interface StandingsTableProps {
  standings: StandingRow[];
  currentUserId?: number;
}

export function StandingsTable({ standings, currentUserId }: StandingsTableProps) {
  if (standings.length === 0) {
    return <p className="text-sm text-zinc-500">Aucun joueur dans cette ligue pour le moment.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800">
            <th className="py-2 pr-3 font-medium">Rang</th>
            <th className="py-2 pr-3 font-medium">Joueur</th>
            <th className="py-2 pr-3 text-right font-medium">Points</th>
            <th className="py-2 pr-3 text-right font-medium">Scores exacts</th>
            <th className="py-2 pr-3 text-right font-medium">Pronostics</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => {
            const isCurrent = row.userId === currentUserId;
            return (
              <tr
                key={row.userId}
                className={`border-b border-zinc-100 last:border-0 dark:border-zinc-900 ${
                  isCurrent ? "bg-emerald-50 font-medium dark:bg-emerald-950/40" : ""
                }`}
              >
                <td className="py-2 pr-3 tabular-nums text-zinc-500">{row.rank}</td>
                <td className="py-2 pr-3">
                  {row.name}
                  {isCurrent && <span className="ml-2 text-xs text-emerald-700 dark:text-emerald-300">vous</span>}
                </td>
                <td className="py-2 pr-3 text-right font-semibold tabular-nums">{row.points}</td>
                <td className="py-2 pr-3 text-right tabular-nums text-zinc-600 dark:text-zinc-400">{row.exactScores}</td>
                <td className="py-2 pr-3 text-right tabular-nums text-zinc-600 dark:text-zinc-400">{row.predictionsCount}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
