export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type Gender = "male" | "female";

export interface Player {
  id: string;
  name: string;
  skill: SkillLevel;
  gender: Gender;
  checkedIn: boolean;
}

export type MatchFormat = "mens" | "womens" | "coed";

export type WinningTeam = "team1" | "team2";

export interface CourtMatch {
  courtId: number;
  format: MatchFormat;
  team1: [string, string];
  team2: [string, string];
  winner: WinningTeam | null;
  scoreTeam1: number | null;
  scoreTeam2: number | null;
}

export const FORMAT_LABELS: Record<MatchFormat, string> = {
  mens: "Men vs Men",
  womens: "Women vs Women",
  coed: "Co-ed (mixed teams)",
};

export interface RoundRecord {
  roundNumber: number;
  courts: CourtMatch[];
  timestamp: number;
}

export interface SessionState {
  players: Player[];
  numCourts: number;
  waitlist: string[];
  courts: CourtMatch[];
  roundNumber: number;
  history: RoundRecord[];
  sessionStarted: boolean;
}

export const SKILL_LABELS: Record<SkillLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const SKILL_COLORS: Record<SkillLevel, string> = {
  beginner: "bg-green-100 text-green-900 ring-1 ring-green-300",
  intermediate: "bg-green-200 text-green-950 ring-1 ring-green-400",
  advanced: "bg-brand text-brand-light ring-1 ring-brand",
};

export const SKILL_ORDER: SkillLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
];

export function skillIndex(skill: SkillLevel): number {
  return SKILL_ORDER.indexOf(skill);
}

export function canMixSkills(a: SkillLevel, b: SkillLevel): boolean {
  return Math.abs(skillIndex(a) - skillIndex(b)) <= 1;
}

export function courtSkillValid(skills: SkillLevel[]): boolean {
  const min = Math.min(...skills.map(skillIndex));
  const max = Math.max(...skills.map(skillIndex));
  return max - min <= 1;
}

/** Valid formats: 4 men, 4 women, or 2 men + 2 women (co-ed). */
export function getCourtFormat(genders: Gender[]): MatchFormat | null {
  if (genders.length !== 4) return null;
  const males = genders.filter((g) => g === "male").length;
  if (males === 4) return "mens";
  if (males === 0) return "womens";
  if (males === 2) return "coed";
  return null;
}

export function courtGenderValid(genders: Gender[]): boolean {
  return getCourtFormat(genders) !== null;
}
