import type { Player, CourtMatch, RoundRecord } from "./types";
import { courtSkillValid, getCourtFormat } from "./types";
import { assignTeamsForPlayers } from "./matchmaking";

export type ManualCourtDraft = {
  courtId: number;
  team1: [string, string];
  team2: [string, string];
};

export function createEmptyDraft(numCourts: number): ManualCourtDraft[] {
  return Array.from({ length: numCourts }, (_, i) => ({
    courtId: i + 1,
    team1: ["", ""] as [string, string],
    team2: ["", ""] as [string, string],
  }));
}

export function draftFromWaitlist(
  waitlist: string[],
  numCourts: number
): ManualCourtDraft[] {
  const draft = createEmptyDraft(numCourts);
  let idx = 0;
  for (const court of draft) {
    const slots: (keyof ManualCourtDraft)[] = ["team1", "team2"];
    for (const slot of slots) {
      const pair = court[slot] as [string, string];
      pair[0] = waitlist[idx++] ?? "";
      pair[1] = waitlist[idx++] ?? "";
    }
  }
  return draft;
}

export function validateCourtDraft(
  draft: ManualCourtDraft,
  players: Player[]
): string[] {
  const ids = [...draft.team1, ...draft.team2];
  const errors: string[] = [];
  if (ids.some((id) => !id)) {
    errors.push("Select all 4 players");
    return errors;
  }
  if (new Set(ids).size !== 4) {
    errors.push("Each player can only appear once");
    return errors;
  }
  const group = ids.map((id) => players.find((p) => p.id === id)!).filter(Boolean);
  if (group.length !== 4) {
    errors.push("Invalid player selection");
    return errors;
  }
  const skills = group.map((p) => p.skill);
  if (!courtSkillValid(skills)) {
    errors.push("Skill levels incompatible (no Beginner + Advanced)");
  }
  const format = getCourtFormat(group.map((p) => p.gender));
  if (!format) {
    errors.push("Need 4M, 4F, or 2M+2F for this court");
  }
  return errors;
}

export function buildCourtsFromDraft(
  draft: ManualCourtDraft[],
  players: Player[],
  history: RoundRecord[]
): { courts: CourtMatch[]; errors: Record<number, string[]> } {
  const courts: CourtMatch[] = [];
  const errors: Record<number, string[]> = {};

  for (const d of draft) {
    const courtErrors = validateCourtDraft(d, players);
    if (courtErrors.length > 0) {
      errors[d.courtId] = courtErrors;
      continue;
    }
    const ids = [...d.team1, ...d.team2] as [string, string, string, string];
    const group = ids.map((id) => players.find((p) => p.id === id)!);
    const format = getCourtFormat(group.map((p) => p.gender))!;
    const teams = assignTeamsForPlayers(group, format, history);
    if (!teams) {
      errors[d.courtId] = ["Could not form teams"];
      continue;
    }
    courts.push({
      courtId: d.courtId,
      format,
      team1: teams.team1,
      team2: teams.team2,
      winner: null,
      scoreTeam1: null,
      scoreTeam2: null,
    });
  }

  return { courts, errors };
}

export function getUsedPlayerIds(draft: ManualCourtDraft[]): Set<string> {
  const used = new Set<string>();
  draft.forEach((d) => {
    [...d.team1, ...d.team2].forEach((id) => {
      if (id) used.add(id);
    });
  });
  return used;
}

export function finalizeRoundWithCourts(
  waitlist: string[],
  currentCourts: CourtMatch[],
  newCourts: CourtMatch[],
  checkedIn: Set<string>
): string[] {
  const playingIds = new Set(
    newCourts.flatMap((c) => [...c.team1, ...c.team2])
  );

  let queue = [...waitlist].filter((id) => checkedIn.has(id));

  if (currentCourts.length > 0) {
    const playedIds = currentCourts.flatMap((c) => [
      ...c.team1,
      ...c.team2,
    ]);
    const playing = new Set(playedIds);
    const notPlaying = queue.filter((id) => !playing.has(id));
    const playedInOrder = queue.filter((id) => playing.has(id));
    queue = [...notPlaying, ...playedInOrder];
  }

  const newWaitlist = queue.filter((id) => !playingIds.has(id));
  const playedFromRotation = currentCourts.flatMap((c) => [
    ...c.team1,
    ...c.team2,
  ]);
  const atBack = playedFromRotation.filter(
    (id) => checkedIn.has(id) && !playingIds.has(id)
  );
  const atBackSet = new Set(atBack);
  const front = newWaitlist.filter((id) => !atBackSet.has(id));
  return [...front, ...atBack];
}
