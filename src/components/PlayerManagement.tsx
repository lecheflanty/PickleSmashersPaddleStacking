"use client";

import { useRef, useState } from "react";
import type { Player, SkillLevel, Gender } from "@/lib/types";
import { SKILL_LABELS } from "@/lib/types";
import { SkillBadge } from "./SkillBadge";

interface PlayerManagementProps {
  players: Player[];
  onToggleCheckIn: (id: string) => void;
  onAddPlayer: (name: string, skill: SkillLevel, gender: Gender) => void;
  onUpdatePlayer: (
    id: string,
    updates: Partial<Pick<Player, "name" | "skill" | "gender">>
  ) => void;
  onRemovePlayer: (id: string) => void;
  onImportCSV: (text: string) => void;
  onExportCSV: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (text: string) => void;
}

export function PlayerManagement({
  players,
  onToggleCheckIn,
  onAddPlayer,
  onUpdatePlayer,
  onRemovePlayer,
  onImportCSV,
  onExportCSV,
  onExportBackup,
  onImportBackup,
}: PlayerManagementProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSkill, setNewSkill] = useState<SkillLevel>("intermediate");
  const [newGender, setNewGender] = useState<Gender>("male");
  const [filter, setFilter] = useState("");

  const filtered = players.filter((p) =>
    p.name.toLowerCase().includes(filter.toLowerCase())
  );

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportCSV(reader.result as string);
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAddPlayer(newName.trim(), newSkill, newGender);
    setNewName("");
    setShowAdd(false);
  };

  return (
    <section className="card overflow-hidden">
      <div className="border-b border-surface-border p-4">
        <h2 className="text-sm font-semibold text-ink">Roster</h2>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary w-full text-left"
          >
            Import Reclub CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleFile}
          />
          <button type="button" onClick={onExportCSV} className="btn-secondary w-full">
            Export session CSV
          </button>
          {onExportBackup && onImportBackup && (
            <>
              <button
                type="button"
                onClick={() => backupRef.current?.click()}
                className="btn-secondary w-full text-xs"
              >
                Restore backup
              </button>
              <input
                ref={backupRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () =>
                    onImportBackup(reader.result as string);
                  reader.readAsText(file);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={onExportBackup}
                className="btn-secondary w-full text-xs"
              >
                Save backup
              </button>
            </>
          )}
        </div>
      </div>

      <div className="border-b border-surface-border p-4">
        <div className="flex gap-2">
          <input
            type="search"
            placeholder="Search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-minimal flex-1"
          />
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="btn-primary shrink-0 px-3"
          >
            Add
          </button>
        </div>
        {showAdd && (
          <div className="mt-3 space-y-2 rounded-lg bg-surface-muted p-3">
            <input
              type="text"
              placeholder="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="input-minimal"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value as SkillLevel)}
                className="input-minimal"
              >
                {(Object.keys(SKILL_LABELS) as SkillLevel[]).map((s) => (
                  <option key={s} value={s}>
                    {SKILL_LABELS[s]}
                  </option>
                ))}
              </select>
              <select
                value={newGender}
                onChange={(e) => setNewGender(e.target.value as Gender)}
                className="input-minimal"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <button type="button" onClick={handleAdd} className="btn-primary w-full">
              Save
            </button>
          </div>
        )}
      </div>

      <div className="max-h-[24rem] divide-y divide-surface-border overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-sm font-medium text-ink-muted">No players</p>
        ) : (
          filtered.map((player) => (
            <PlayerRow
              key={player.id}
              player={player}
              onToggleCheckIn={onToggleCheckIn}
              onUpdatePlayer={onUpdatePlayer}
              onRemovePlayer={onRemovePlayer}
            />
          ))
        )}
      </div>

      <div className="bg-brand-light px-4 py-2 text-xs font-bold text-brand">
        {players.filter((p) => p.checkedIn).length} / {players.length} checked in
      </div>
    </section>
  );
}

function PlayerRow({
  player,
  onToggleCheckIn,
  onUpdatePlayer,
  onRemovePlayer,
}: {
  player: Player;
  onToggleCheckIn: (id: string) => void;
  onUpdatePlayer: PlayerManagementProps["onUpdatePlayer"];
  onRemovePlayer: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <label className="relative inline-flex shrink-0 cursor-pointer">
        <input
          type="checkbox"
          checked={player.checkedIn}
          onChange={() => onToggleCheckIn(player.id)}
          className="peer sr-only"
        />
        <div className="h-6 w-10 rounded-full bg-surface-border after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-all peer-checked:bg-brand peer-checked:after:translate-x-4" />
      </label>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{player.name}</p>
        <div className="mt-1 flex gap-1.5">
          <select
            value={player.skill}
            onChange={(e) =>
              onUpdatePlayer(player.id, {
                skill: e.target.value as SkillLevel,
              })
            }
            className="rounded-md border border-surface-border bg-white px-1.5 py-0.5 text-xs font-medium text-ink"
          >
            {(Object.keys(SKILL_LABELS) as SkillLevel[]).map((s) => (
              <option key={s} value={s}>
                {SKILL_LABELS[s]}
              </option>
            ))}
          </select>
          <select
            value={player.gender}
            onChange={(e) =>
              onUpdatePlayer(player.id, {
                gender: e.target.value as Gender,
              })
            }
            className="rounded-md border border-surface-border bg-white px-1.5 py-0.5 text-xs font-medium text-ink capitalize"
          >
            <option value="male">M</option>
            <option value="female">F</option>
          </select>
        </div>
      </div>
      <SkillBadge skill={player.skill} />
      <button
        type="button"
        onClick={() => onRemovePlayer(player.id)}
        className="text-lg font-bold text-ink-muted hover:text-red-600"
        aria-label={`Remove ${player.name}`}
      >
        ×
      </button>
    </div>
  );
}
