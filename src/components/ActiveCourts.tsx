import { useMemo, useState } from "react";
import type { CourtMatch, Player, WinningTeam } from "@/lib/types";
import { FORMAT_LABELS } from "@/lib/types";
import { SkillBadge } from "./SkillBadge";

interface ActiveCourtsProps {
  courts: CourtMatch[];
  playerMap: Map<string, Player>;
  numCourts: number;
  onEndMatch: (
    courtId: number,
    winner: WinningTeam,
    scoreTeam1: number | null,
    scoreTeam2: number | null
  ) => void;
}

function TeamRow({
  label,
  ids,
  playerMap,
}: {
  label: string;
  ids: [string, string];
  playerMap: Map<string, Player>;
}) {
  return (
    <div className="rounded-lg bg-surface-muted p-2.5">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
        {label}
      </p>
      <div className="space-y-1">
        {ids.map((id) => {
          const p = playerMap.get(id);
          if (!p) return null;
          return (
            <div
              key={id}
              className="flex items-center justify-between gap-2 rounded-md border border-surface-border bg-white px-2 py-1.5"
            >
              <span className="truncate text-sm font-semibold text-ink">
                {p.name}
              </span>
              <SkillBadge skill={p.skill} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ActiveCourts({
  courts,
  playerMap,
  numCourts,
  onEndMatch,
}: ActiveCourtsProps) {
  const slots = useMemo(
    () => Array.from({ length: numCourts }, (_, i) => i + 1),
    [numCourts]
  );

  const [scoreByCourt, setScoreByCourt] = useState<
    Record<number, { s1: string; s2: string }>
  >({});

  const getScores = (courtId: number) => {
    const current = scoreByCourt[courtId];
    return current ?? { s1: "11", s2: "0" };
  };

  const parseScore = (v: string): number | null => {
    const n = Number(v);
    if (!Number.isFinite(n)) return null;
    return Math.trunc(n);
  };

  return (
    <section>
      <h2 className="mb-1 text-base font-bold text-ink">Active courts</h2>
      <p className="mb-4 text-sm font-medium text-ink-muted">
        When a game finishes, record the score and tap End Match.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {slots.map((courtNum) => {
          const match = courts.find((c) => c.courtId === courtNum);
          const { s1, s2 } = getScores(courtNum);

          return (
            <div key={courtNum} className="card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-medium text-ink">Court {courtNum}</h3>
                {match ? (
                  <span className="text-[11px] font-medium text-ink-muted">
                    {FORMAT_LABELS[match.format]}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-ink-muted">
                    Idle
                  </span>
                )}
              </div>

              {match ? (
                <div className="space-y-2">
                  <TeamRow label="Team 1" ids={match.team1} playerMap={playerMap} />
                  <div className="py-0.5 text-center text-[10px] font-semibold text-ink-muted">
                    vs
                  </div>
                  <TeamRow label="Team 2" ids={match.team2} playerMap={playerMap} />

                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-surface-border pt-3">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-ink-muted">
                        Team 1 score
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={s1}
                        onChange={(e) =>
                          setScoreByCourt((prev) => ({
                            ...prev,
                            [courtNum]: {
                              s1: e.target.value,
                              s2: (prev[courtNum]?.s2 ?? "0") as string,
                            },
                          }))
                        }
                        className="input-minimal bg-white"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-ink-muted">
                        Team 2 score
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={s2}
                        onChange={(e) =>
                          setScoreByCourt((prev) => ({
                            ...prev,
                            [courtNum]: {
                              s1: (prev[courtNum]?.s1 ?? "11") as string,
                              s2: e.target.value,
                            },
                          }))
                        }
                        className="input-minimal bg-white"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onEndMatch(
                          courtNum,
                          "team1",
                          parseScore(s1),
                          parseScore(s2)
                        );
                        setScoreByCourt((prev) => ({
                          ...prev,
                          [courtNum]: { s1: "11", s2: "0" },
                        }));
                      }}
                      className="btn-secondary text-xs py-2"
                    >
                      End (Team 1 wins)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEndMatch(
                          courtNum,
                          "team2",
                          parseScore(s1),
                          parseScore(s2)
                        );
                        setScoreByCourt((prev) => ({
                          ...prev,
                          [courtNum]: { s1: "11", s2: "0" },
                        }));
                      }}
                      className="btn-secondary text-xs py-2"
                    >
                      End (Team 2 wins)
                    </button>
                  </div>
                </div>
              ) : (
                <p className="py-8 text-center text-xs font-medium text-ink-muted">
                  Waiting for players
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
