"use client";

import { useState, useEffect, useMemo } from "react";
import type { Player } from "@/lib/types";
import type { ManualCourtDraft } from "@/lib/manualRound";
import {
  createEmptyDraft,
  draftFromWaitlist,
  buildCourtsFromDraft,
  getUsedPlayerIds,
  validateCourtDraft,
} from "@/lib/manualRound";
import { SkillBadge } from "./SkillBadge";

interface ManualRoundEditorProps {
  numCourts: number;
  waitlist: string[];
  players: Player[];
  onApply: (courts: ReturnType<typeof buildCourtsFromDraft>["courts"]) => void;
}

function PlayerSelect({
  value,
  options,
  onChange,
  label,
}: {
  value: string;
  options: Player[];
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-muted">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-minimal text-xs"
      >
        <option value="">—</option>
        {options.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ManualRoundEditor({
  numCourts,
  waitlist,
  players,
  onApply,
}: ManualRoundEditorProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ManualCourtDraft[]>(() =>
    createEmptyDraft(numCourts)
  );

  useEffect(() => {
    setDraft(createEmptyDraft(numCourts));
  }, [numCourts]);

  const checkedIn = useMemo(
    () => players.filter((p) => p.checkedIn),
    [players]
  );

  const usedIds = getUsedPlayerIds(draft);

  const optionsForSlot = (currentValue: string) =>
    checkedIn.filter((p) => p.id === currentValue || !usedIds.has(p.id));

  const updateSlot = (
    courtId: number,
    team: "team1" | "team2",
    slot: 0 | 1,
    playerId: string
  ) => {
    setDraft((prev) =>
      prev.map((c) => {
        if (c.courtId !== courtId) return c;
        const t = [...c[team]] as [string, string];
        t[slot] = playerId;
        return { ...c, [team]: t };
      })
    );
  };

  const handleLoadQueue = () => {
    setDraft(draftFromWaitlist(waitlist, numCourts));
  };

  const handleApply = () => {
    const { courts, errors } = buildCourtsFromDraft(draft, players, []);
    const hasErrors = Object.keys(errors).length > 0;
    if (courts.length === 0 || hasErrors) return;
    onApply(courts);
    setOpen(false);
    setDraft(createEmptyDraft(numCourts));
  };

  const canApply = useMemo(() => {
    const { courts, errors } = buildCourtsFromDraft(draft, players, []);
    return courts.length > 0 && Object.keys(errors).length === 0;
  }, [draft, players]);

  return (
    <section className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3.5 text-left sm:px-5"
      >
        <div>
          <h2 className="text-sm font-semibold text-ink">
            Customize next round
          </h2>
          <p className="mt-0.5 text-xs font-medium text-brand-muted">
            Pick players for each court manually
          </p>
        </div>
        <span className="text-xs font-medium text-ink-muted">{open ? "Close" : "Open"}</span>
      </button>

      {open && (
        <div className="space-y-5 border-t border-surface-border px-4 pb-5 pt-4 sm:px-5">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleLoadQueue} className="btn-secondary">
              Load from queue
            </button>
            <button
              type="button"
              onClick={() => setDraft(createEmptyDraft(numCourts))}
              className="btn-secondary"
            >
              Clear courts
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {draft.map((court) => {
              const errs = validateCourtDraft(court, players);
              return (
                <div
                  key={court.courtId}
                  className="rounded-lg border border-surface-border bg-slate-50 p-3"
                >
                  <p className="mb-3 text-xs font-semibold text-ink">
                    Court {court.courtId}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <PlayerSelect
                      label="Team 1 · A"
                      value={court.team1[0]}
                      options={optionsForSlot(court.team1[0])}
                      onChange={(id) =>
                        updateSlot(court.courtId, "team1", 0, id)
                      }
                    />
                    <PlayerSelect
                      label="Team 1 · B"
                      value={court.team1[1]}
                      options={optionsForSlot(court.team1[1])}
                      onChange={(id) =>
                        updateSlot(court.courtId, "team1", 1, id)
                      }
                    />
                    <PlayerSelect
                      label="Team 2 · A"
                      value={court.team2[0]}
                      options={optionsForSlot(court.team2[0])}
                      onChange={(id) =>
                        updateSlot(court.courtId, "team2", 0, id)
                      }
                    />
                    <PlayerSelect
                      label="Team 2 · B"
                      value={court.team2[1]}
                      options={optionsForSlot(court.team2[1])}
                      onChange={(id) =>
                        updateSlot(court.courtId, "team2", 1, id)
                      }
                    />
                  </div>
                  {errs.length > 0 && (
                    <p className="mt-2 text-[11px] text-red-600">{errs[0]}</p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleApply}
            disabled={!canApply}
            className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40"
          >
            Apply manual round
          </button>
          <p className="text-center text-xs font-medium text-ink-muted">
            Teams are paired automatically from your 4 picks (co-ed = mixed
            partners).
          </p>
        </div>
      )}
    </section>
  );
}
