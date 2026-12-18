import { initials } from "@/lib/format";
import type { StandingRow } from "@/lib/types";

interface StandingsTableProps {
  standings: StandingRow[];
  currentUserId?: number;
}

export function StandingsTable({ standings, currentUserId }: StandingsTableProps) {
  if (standings.length === 0) {
    return (
      <p className="rounded-[8px] border-[1.5px] border-dashed border-rule bg-paper px-4 py-5 text-sm text-muted">
        Aucun joueur dans cette ligue pour le moment.
      </p>
    );
  }

  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[280px] table-fixed border-collapse text-[13px]">
        <caption className="sr-only">Classement de la ligue</caption>
        <colgroup>
          <col className="w-[26px]" />
          <col />
          <col className="w-[50px]" />
          <col className="w-[50px]" />
          <col className="w-[34px]" />
        </colgroup>
        <thead>
          <tr className="border-b-2 border-ink text-left text-[11px] uppercase tracking-[0.02em] text-muted">
            <th scope="col" className="pb-2 font-bold">
              N°
            </th>
            <th scope="col" className="pb-2 pr-2 font-bold">
              Joueur
            </th>
            <th scope="col" className="pb-2 pr-1.5 text-right font-bold">
              Exacts
            </th>
            <th scope="col" className="pb-2 pr-1.5 text-right font-bold">
              Pronos
            </th>
            <th scope="col" className="pb-2 text-right font-bold">
              Pts
            </th>
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => {
            const isCurrent = row.userId === currentUserId;
            const isLeader = row.rank === 1;
            return (
              <tr
                key={row.userId}
                className={`border-b border-rule last:border-0 ${
                  isLeader ? "leader-row" : isCurrent ? "bg-blue-tint" : ""
                }`}
              >
                <td className="py-2">
                  <span
                    className={`num-tab h-6 w-6 text-[12px] ${isLeader ? "" : "light"}`}
                    aria-label={`Rang ${row.rank}`}
                  >
                    {row.rank}
                  </span>
                </td>
                <td className="py-2 pr-1">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="disc h-7 w-7 bg-paper text-[11px] text-ink"
                      aria-hidden="true"
                    >
                      {initials(row.name)}
                    </span>
                    <span className="truncate font-semibold" title={row.name}>
                      {row.name}
                    </span>
                    {isCurrent && (
                      <span className="shrink-0 rounded-[3px] border-[1.5px] border-ink bg-ink px-1 py-px text-[11px] font-extrabold uppercase tracking-normal text-paper">
                        vous
                      </span>
                    )}
                  </span>
                </td>
                <td className="py-2 pr-1.5 text-right text-inksoft">{row.exactScores}</td>
                <td className="py-2 pr-1.5 text-right text-inksoft">{row.predictionsCount}</td>
                <td className="py-2 text-right font-display text-[1.05rem] leading-none">{row.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
