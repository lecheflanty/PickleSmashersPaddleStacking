"use client";

import { useMemo, useState } from "react";
import type { Player } from "@/lib/types";
import type { ManualCourtDraft } from "@/lib/manualRound";
import { validateCourtDraft } from "@/lib/manualRound";

import { SkillBadge } from "./SkillBadge";

interface CustomMatchSchedulerProps {
  waitlist: string[];
  players: Player[];
  onScheduleCustomMatch: (selectedPlayerIds: string[]) => void;
}

export function CustomMatchScheduler({
  waitlist,
  players,
  onScheduleCustomMatch,
}: CustomMatchSchedulerProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<[string, string, string, string]>([
    "",
    "",
    "",
    "",
  ]);

  const availablePlayers = useMemo(() => {
    const set = new Set(waitlist);
    return players
      .filter((p) => p.checkedIn && set.has(p.id))
      .sort((a, b) => waitlist.indexOf(a.id) - waitlist.indexOf(b.id));
  }, [players, waitlist]);

  const draft: ManualCourtDraft = {
    courtId: 1,
    team1: [selected[0], selected[1]],
    team2: [selected[2], selected[3]],
  };

  const errors = useMemo(() => {
    return validateCourtDraft(draft, players);
  }, [draft, players]);

  const canSchedule = errors.length === 0;

  const setSlot = (idx: number, playerId: string) => {
    setSelected((prev) => {
      const next: [string, string, string, string] = [...prev] as any;
      next[idx] = playerId;
      return next;
    });
  };

  const optionsForSlot = (idx: number) => {
    const current = selected[idx];
    const chosen = new Set(selected);
    // Allow the currently selected option to stay.
    chosen.delete(current);
    return availablePlayers.filter((p) => !chosen.has(p.id) || p.id === current);
  };

  return (
    <section className="card p-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <h2 className="text-base font-bold text-brand">Custom match</h2>
          <p className="mt-0.5 text-sm font-medium text-brand-muted">
            Pick 4 players; schedule fairly (no line-cutting)
          </p>
        </div>
        <span className="btn-secondary px-3 py-1.5 text-xs">{open ? "Done" : "Edit"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {selected.map((value, idx) => (
              <label key={idx} className="block">
                <span className="mb-1 block text-xs font-bold text-brand">
                  Pick {idx + 1}
                </span>
                <select
                  value={value}
                  onChange={(e) => setSlot(idx, e.target.value)}
                  className="input-minimal"
                >
                  <option value="">—</option>
                  {optionsForSlot(idx).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {value && (
                  <div className="mt-1.5">
                    <SkillBadge
                      skill={players.find((p) => p.id === value)?.skill ?? "beginner"}
                    />
                  </div>
                )}
              </label>
            ))}
          </div>

          {errors.length > 0 && (
            <p className="text-xs font-semibold text-red-600">
              {errors[0]}
            </p>
          )}

          <button
            type="button"
            disabled={!canSchedule}
            onClick={() => {
              if (!canSchedule) return;
              onScheduleCustomMatch([...selected]);
              setOpen(false);
              setSelected(["", "", "", ""]);
            }}
            className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40"
          >
            Schedule custom match
          </button>

          <p className="text-xs font-medium text-ink-muted">
            This match is inserted into the queue fairly, based on the
            deepest selected player.
          </p>
        </div>
      )}
    </section>
  );
}

