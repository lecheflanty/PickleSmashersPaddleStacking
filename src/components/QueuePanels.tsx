"use client";

import { useMemo, useState } from "react";
import type { CourtMatch, Player } from "@/lib/types";
import { FORMAT_LABELS } from "@/lib/types";
import { PlayerChip } from "./PlayerChip";
import { SkillBadge } from "./SkillBadge";

interface QueuePanelsProps {
  nextUp: string[];
  generalWaitlist: string[];
  upcomingCourts: CourtMatch[];
  playerMap: Map<string, Player>;
  players: Player[];
  onReplaceWaitlistPlayer: (index: number, newPlayerId: string) => void;
}

function upcomingCourtLabel(index: number): string {
  if (index === 0) return "Next court";
  if (index === 1) return "Court after that";
  return `Court ${index + 1} after that`;
}

function teamNames(
  ids: [string, string],
  playerMap: Map<string, Player>
): string {
  return ids
    .map((id) => playerMap.get(id)?.name ?? "Unknown")
    .join(" & ");
}

function UpcomingMatchPreview({
  match,
  label,
  playerMap,
}: {
  match: CourtMatch;
  label: string;
  playerMap: Map<string, Player>;
}) {
  const team1 = teamNames(match.team1, playerMap);
  const team2 = teamNames(match.team2, playerMap);

  return (
    <div className="rounded-lg border-2 border-brand/30 bg-brand-light/40 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-brand">
          {label}
        </p>
        <span className="rounded-md border border-brand/40 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-brand-muted">
          {FORMAT_LABELS[match.format]}
        </span>
      </div>
      <p className="text-center text-sm font-semibold leading-relaxed text-brand">
        <span className="text-brand">{team1}</span>
        <span className="mx-2 font-bold text-brand-muted">vs</span>
        <span className="text-brand">{team2}</span>
      </p>
    </div>
  );
}

export function QueuePanels({
  nextUp,
  generalWaitlist,
  upcomingCourts,
  playerMap,
  players,
  onReplaceWaitlistPlayer,
}: QueuePanelsProps) {
  const [editingNextUp, setEditingNextUp] = useState(false);

  const availableIds = useMemo(() => {
    const set = new Set([...nextUp, ...generalWaitlist]);
    return Array.from(set);
  }, [nextUp, generalWaitlist]);

  const checkedIn = useMemo(() => {
    const set = new Set(availableIds);
    return players
      .filter((p) => p.checkedIn && set.has(p.id))
      .sort((a, b) => availableIds.indexOf(a.id) - availableIds.indexOf(b.id));
  }, [players, availableIds]);

  const queueShort = nextUp.length > 0 && nextUp.length < 4;
  const queueBlocked =
    nextUp.length >= 4 && upcomingCourts.length === 0 && !editingNextUp;

  return (
    <div className="space-y-3">
      <section className="card p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-brand">Next up</h2>
            <p className="text-sm font-medium text-brand-muted">
              Upcoming matchups when a court opens
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingNextUp(!editingNextUp)}
            className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
          >
            {editingNextUp ? "Done" : "Edit"}
          </button>
        </div>

        {nextUp.length === 0 ? (
          <p className="py-6 text-center text-sm font-medium text-brand-muted">
            Queue empty — check in players first
          </p>
        ) : editingNextUp ? (
          <ul className="space-y-2">
            {nextUp.map((id, index) => {
              const current = playerMap.get(id);
              return (
                <li
                  key={`slot-${index}`}
                  className="rounded-lg border-2 border-surface-border bg-brand-light/50 p-3"
                >
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-brand">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[10px]">
                        {index + 1}
                      </span>
                      Position {index + 1}
                    </span>
                    <select
                      value={id}
                      onChange={(e) =>
                        onReplaceWaitlistPlayer(index, e.target.value)
                      }
                      className="input-minimal"
                    >
                      {checkedIn.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.skill})
                        </option>
                      ))}
                    </select>
                  </label>
                  {current && (
                    <div className="mt-2 flex items-center gap-2">
                      <SkillBadge skill={current.skill} />
                      <span className="text-xs font-medium capitalize text-brand-muted">
                        {current.gender}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : upcomingCourts.length > 0 ? (
          <div className="space-y-2">
            {upcomingCourts.map((match, index) => (
              <UpcomingMatchPreview
                key={`upcoming-${index}`}
                match={match}
                label={upcomingCourtLabel(index)}
                playerMap={playerMap}
              />
            ))}
          </div>
        ) : queueShort ? (
          <p className="py-4 text-center text-sm font-medium text-brand-muted">
            Waiting for more players ({nextUp.length} in queue — need 4)
          </p>
        ) : queueBlocked ? (
          <p className="py-4 text-center text-sm font-medium text-brand-muted">
            No valid matchup from the front of the queue — use Edit to adjust
            order or wait for more players
          </p>
        ) : null}

        {!editingNextUp && nextUp.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-semibold text-brand-muted hover:text-brand">
              Queue order ({nextUp.length} players)
            </summary>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {nextUp.map((id, i) => {
                const p = playerMap.get(id);
                if (!p) return null;
                return <PlayerChip key={id} player={p} index={i + 1} />;
              })}
            </div>
          </details>
        )}

        {editingNextUp && (
          <p className="mt-3 text-xs font-medium text-brand-muted">
            Choose a checked-in player for each spot. Swapping names updates
            the queue order.
          </p>
        )}
      </section>

      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-brand">Waitlist</h2>
          <span className="rounded-md border border-brand bg-brand-light px-2 py-0.5 text-xs font-bold text-brand">
            {generalWaitlist.length}
          </span>
        </div>
        {generalWaitlist.length === 0 ? (
          <p className="py-6 text-center text-sm font-medium text-brand-muted">
            No one else waiting
          </p>
        ) : (
          <div className="max-h-56 space-y-1.5 overflow-y-auto">
            {generalWaitlist.map((id, i) => {
              const p = playerMap.get(id);
              if (!p) return null;
              return (
                <PlayerChip
                  key={id}
                  player={p}
                  index={nextUp.length + i + 1}
                  compact
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
