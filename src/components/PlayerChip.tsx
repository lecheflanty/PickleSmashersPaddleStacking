import type { Player } from "@/lib/types";
import { SkillBadge } from "./SkillBadge";

interface PlayerChipProps {
  player: Player;
  index?: number;
  compact?: boolean;
}

export function PlayerChip({ player, index, compact }: PlayerChipProps) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-lg border border-surface-border bg-white ${
        compact ? "px-2.5 py-2" : "px-3 py-2.5"
      }`}
    >
      {index !== undefined && (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-brand bg-brand-light text-[10px] font-bold text-brand">
          {index}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-semibold text-ink"
        >
          {player.name}
        </p>
      </div>
      <SkillBadge skill={player.skill} />
    </div>
  );
}
