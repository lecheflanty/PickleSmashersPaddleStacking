import type { RoundRecord, Player } from "@/lib/types";

interface RoundResultsProps {
  history: RoundRecord[];
  playerMap: Map<string, Player>;
}

function teamNames(
  ids: [string, string],
  playerMap: Map<string, Player>
): string {
  return ids.map((id) => playerMap.get(id)?.name ?? "?").join(" & ");
}

export function RoundResults({ history, playerMap }: RoundResultsProps) {
  if (history.length === 0) return null;

  const recent = [...history].reverse().slice(0, 5);

  return (
    <section className="card p-4">
      <h2 className="text-sm font-semibold text-ink">Results</h2>
      <div className="mt-3 space-y-3">
        {recent.map((round) => (
          <div
            key={`${round.roundNumber}-${round.timestamp}`}
            className="border-t border-surface-border pt-3 first:border-0 first:pt-0"
          >
            <p className="text-xs font-medium text-ink-muted">
              Match {round.roundNumber}
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-ink">
              {round.courts.map((court) => (
                <li key={court.courtId}>
                  Court {court.courtId}:{" "}
                  {court.winner ? (
                    <span className="font-semibold">
                      {court.winner === "team1"
                        ? `${teamNames(court.team1, playerMap)} def ${teamNames(
                            court.team2,
                            playerMap
                          )}`
                        : `${teamNames(court.team2, playerMap)} def ${teamNames(
                            court.team1,
                            playerMap
                          )}`}
                      {typeof court.scoreTeam1 === "number" &&
                      typeof court.scoreTeam2 === "number"
                        ? `, ${court.scoreTeam1}-${court.scoreTeam2}`
                        : ""}
                    </span>
                  ) : (
                    <span className="text-ink-faint">
                      {teamNames(court.team1, playerMap)} vs{" "}
                      {teamNames(court.team2, playerMap)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
