import type { SkillLevel } from "@/lib/types";
import { SKILL_LABELS, SKILL_COLORS } from "@/lib/types";

export function SkillBadge({ skill }: { skill: SkillLevel }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${SKILL_COLORS[skill]}`}
    >
      {SKILL_LABELS[skill].slice(0, 3)}
    </span>
  );
}
