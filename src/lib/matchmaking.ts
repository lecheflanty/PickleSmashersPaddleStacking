import type {
  Player,
  CourtMatch,
  RoundRecord,
  SkillLevel,
  Gender,
  MatchFormat,
} from "./types";
import {
  courtSkillValid,
  getCourtFormat,
  skillIndex,
} from "./types";

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

function getPartnershipCount(
  history: RoundRecord[],
  id1: string,
  id2: string
): number {
  const key = pairKey(id1, id2);
  let count = 0;
  for (const round of history) {
    for (const court of round.courts) {
      const t1 = pairKey(court.team1[0], court.team1[1]);
      const t2 = pairKey(court.team2[0], court.team2[1]);
      if (t1 === key || t2 === key) count++;
    }
  }
  return count;
}

function getOpponentCount(
  history: RoundRecord[],
  id1: string,
  id2: string
): number {
  let count = 0;
  for (const round of history) {
    for (const court of round.courts) {
      const team1 = court.team1;
      const team2 = court.team2;
      const onSameTeam =
        (team1.includes(id1) && team1.includes(id2)) ||
        (team2.includes(id1) && team2.includes(id2));
      const onOpposite =
        (team1.includes(id1) && team2.includes(id2)) ||
        (team2.includes(id1) && team1.includes(id2));
      if (!onSameTeam && onOpposite) count++;
    }
  }
  return count;
}

function scoreTeamAssignment(
  t1: [string, string],
  t2: [string, string],
  history: RoundRecord[]
): number {
  const partnerScore =
    getPartnershipCount(history, t1[0], t1[1]) +
    getPartnershipCount(history, t2[0], t2[1]);
  const opponentScore =
    getOpponentCount(history, t1[0], t2[0]) +
    getOpponentCount(history, t1[0], t2[1]) +
    getOpponentCount(history, t1[1], t2[0]) +
    getOpponentCount(history, t1[1], t2[1]);

  const lastRound = history[history.length - 1];
  let consecutivePenalty = 0;
  if (lastRound) {
    for (const court of lastRound.courts) {
      const allIds = [...court.team1, ...court.team2];
      if (allIds.includes(t1[0]) && allIds.includes(t1[1])) consecutivePenalty += 10;
      if (allIds.includes(t2[0]) && allIds.includes(t2[1])) consecutivePenalty += 10;
      const crossOpp =
        (allIds.includes(t1[0]) && allIds.includes(t2[0])) ||
        (allIds.includes(t1[0]) && allIds.includes(t2[1]));
      if (crossOpp) consecutivePenalty += 5;
    }
  }

  return partnerScore * 2 + opponentScore + consecutivePenalty;
}

function pickBestTeams(
  combos: [[string, string], [string, string]][],
  history: RoundRecord[]
): { team1: [string, string]; team2: [string, string] } {
  let best = combos[0];
  let bestScore = Infinity;
  for (const [t1, t2] of combos) {
    const score = scoreTeamAssignment(t1, t2, history);
    if (score < bestScore) {
      bestScore = score;
      best = [t1, t2];
    }
  }
  return { team1: best[0], team2: best[1] };
}

/** Men vs men or women vs women: same-gender partners on each team. */
function assignSameGenderTeams(
  players: Player[],
  history: RoundRecord[]
): { team1: [string, string]; team2: [string, string] } {
  const [a, b, c, d] = players.map((p) => p.id);
  const combos: [[string, string], [string, string]][] = [
    [
      [a, b],
      [c, d],
    ],
    [
      [a, c],
      [b, d],
    ],
    [
      [a, d],
      [b, c],
    ],
  ];
  return pickBestTeams(combos, history);
}

/** Co-ed: each team is one man + one woman; men vs women across teams. */
function assignCoedTeams(
  players: Player[],
  history: RoundRecord[]
): { team1: [string, string]; team2: [string, string] } | null {
  const males = players.filter((p) => p.gender === "male");
  const females = players.filter((p) => p.gender === "female");
  if (males.length !== 2 || females.length !== 2) return null;

  const combos: [[string, string], [string, string]][] = [
    [
      [males[0].id, females[0].id],
      [males[1].id, females[1].id],
    ],
    [
      [males[0].id, females[1].id],
      [males[1].id, females[0].id],
    ],
  ];
  return pickBestTeams(combos, history);
}

function assignTeams(
  players: Player[],
  format: MatchFormat,
  history: RoundRecord[]
): { team1: [string, string]; team2: [string, string] } | null {
  if (format === "coed") return assignCoedTeams(players, history);
  return assignSameGenderTeams(players, history);
}

/** Exported for manual round builder */
export function assignTeamsForPlayers(
  players: Player[],
  format: MatchFormat,
  history: RoundRecord[]
): { team1: [string, string]; team2: [string, string] } | null {
  return assignTeams(players, format, history);
}

function groupSkillScore(skills: SkillLevel[]): number {
  const indices = skills.map(skillIndex);
  const spread = Math.max(...indices) - Math.min(...indices);
  if (spread === 0) return 0;
  if (spread === 1) return 1;
  return 100;
}

function formCourt(
  group: Player[],
  courtId: number,
  history: RoundRecord[]
): CourtMatch | null {
  if (group.length !== 4) return null;
  const skills = group.map((p) => p.skill);
  const genders = group.map((p) => p.gender);
  const format = getCourtFormat(genders);
  if (!format || !courtSkillValid(skills)) return null;

  const teams = assignTeams(group, format, history);
  if (!teams) return null;

  return {
    courtId,
    format,
    team1: teams.team1,
    team2: teams.team2,
    winner: null,
    scoreTeam1: null,
    scoreTeam2: null,
  };
}

function findBestCourtGroup(
  pool: Player[],
  history: RoundRecord[]
): Player[] | null {
  if (pool.length < 4) return null;

  let bestGroup: Player[] | null = null;
  let bestScore = Infinity;

  const n = pool.length;
  const limit = Math.min(n, 12);

  function scoreGroup(indices: number[]): number {
    const group = indices.map((i) => pool[i]);
    const skills = group.map((p) => p.skill);
    const genders = group.map((p) => p.gender);
    const format = getCourtFormat(genders);
    if (!format || !courtSkillValid(skills)) return Infinity;

    let score = groupSkillScore(skills);
    indices.forEach((idx) => {
      score += idx * 0.1;
    });

    const teams = assignTeams(group, format, history);
    if (!teams) return Infinity;

    const ids = group.map((p) => p.id);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        score += getPartnershipCount(history, ids[i], ids[j]) * 0.5;
        score += getOpponentCount(history, ids[i], ids[j]) * 0.3;
      }
    }
    return score;
  }

  function combine(start: number, picked: number[], depth: number) {
    if (depth === 4) {
      const s = scoreGroup(picked);
      if (s < bestScore) {
        bestScore = s;
        bestGroup = picked.map((i) => pool[i]);
      }
      return;
    }
    for (let i = start; i < limit; i++) {
      picked.push(i);
      combine(i + 1, picked, depth + 1);
      picked.pop();
    }
  }

  combine(0, [], 0);
  return bestGroup;
}

export function rotateWaitlist(
  waitlist: string[],
  currentCourtPlayerIds: string[]
): string[] {
  const playing = new Set(currentCourtPlayerIds);
  const notPlaying = waitlist.filter((id) => !playing.has(id));
  const playedInOrder = waitlist.filter((id) => playing.has(id));
  return [...notPlaying, ...playedInOrder];
}

export function generateRound(
  players: Player[],
  waitlist: string[],
  numCourts: number,
  currentCourts: CourtMatch[],
  history: RoundRecord[]
): {
  courts: CourtMatch[];
  waitlist: string[];
  unassigned: string[];
} {
  const playerMap = new Map(
    players.filter((p) => p.checkedIn).map((p) => [p.id, p])
  );
  const checkedIn = new Set(playerMap.keys());

  let queue = [...waitlist].filter((id) => checkedIn.has(id));

  if (currentCourts.length > 0) {
    const playedIds = currentCourts.flatMap((c) => [
      ...c.team1,
      ...c.team2,
    ]);
    queue = rotateWaitlist(queue, playedIds);
  }

  const courts: CourtMatch[] = [];
  const used = new Set<string>();
  const slotsNeeded = numCourts * 4;

  const pool = queue.filter((id) => playerMap.has(id));
  const availablePool = pool.slice(0, Math.max(slotsNeeded, pool.length));

  for (let courtNum = 0; courtNum < numCourts; courtNum++) {
    const remaining = availablePool
      .filter((id) => !used.has(id))
      .map((id) => playerMap.get(id)!)
      .filter(Boolean);

    const group = findBestCourtGroup(remaining, history);
    if (!group) break;

    const match = formCourt(group, courtNum + 1, history);
    if (!match) break;

    courts.push(match);
    group.forEach((p) => used.add(p.id));
  }

  const playingIds = new Set(
    courts.flatMap((c) => [...c.team1, ...c.team2])
  );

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
  const finalWaitlist = [...front, ...atBack];

  const unassigned = players
    .filter(
      (p) =>
        p.checkedIn &&
        !playingIds.has(p.id) &&
        !finalWaitlist.includes(p.id)
    )
    .map((p) => p.id);

  const mergedWaitlist = [
    ...finalWaitlist,
    ...unassigned.filter((id) => !finalWaitlist.includes(id)),
  ];

  return {
    courts,
    waitlist: mergedWaitlist,
    unassigned,
  };
}

export function getNextUp(waitlist: string[], numCourts: number): string[] {
  const count = Math.min(numCourts * 4, 8);
  return waitlist.slice(0, Math.max(count, Math.min(8, waitlist.length)));
}

export function getGeneralWaitlist(
  waitlist: string[],
  nextUp: string[]
): string[] {
  const nextSet = new Set(nextUp);
  return waitlist.filter((id) => !nextSet.has(id));
}

export function rebuildWaitlistOnCheckIn(
  players: Player[],
  currentWaitlist: string[],
  newPlayerId: string
): string[] {
  if (currentWaitlist.includes(newPlayerId)) return currentWaitlist;
  return [...currentWaitlist, newPlayerId];
}

export function removeFromWaitlist(
  waitlist: string[],
  playerId: string
): string[] {
  return waitlist.filter((id) => id !== playerId);
}

export function getActiveCourtPlayerIds(courts: CourtMatch[]): string[] {
  return courts.flatMap((c) => [...c.team1, ...c.team2]);
}

export function createCourtMatchFromIds(
  courtId: number,
  ids: string[],
  players: Player[],
  history: RoundRecord[]
): CourtMatch | null {
  if (ids.length !== 4) return null;
  const group = ids
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean) as Player[];
  if (group.length !== 4) return null;

  const skills = group.map((p) => p.skill);
  if (!courtSkillValid(skills)) return null;

  const genders = group.map((p) => p.gender);
  const format = getCourtFormat(genders);
  if (!format) return null;

  const teams = assignTeamsForPlayers(group, format, history);
  if (!teams) return null;

  return {
    courtId,
    format,
    team1: teams.team1,
    team2: teams.team2,
    winner: null,
    scoreTeam1: null,
    scoreTeam2: null,
  };
}

export function pickNextCourtFromWaitlist(
  courtId: number,
  waitlist: string[],
  players: Player[],
  history: RoundRecord[]
): { court: CourtMatch | null; waitlist: string[] } {
  if (waitlist.length < 4) return { court: null, waitlist };

  const top4 = waitlist.slice(0, 4);
  const direct = createCourtMatchFromIds(courtId, top4, players, history);
  if (direct) {
    const used = new Set(top4);
    return {
      court: direct,
      waitlist: waitlist.filter((id) => !used.has(id)),
    };
  }

  const candidateIds = waitlist.slice(0, Math.min(8, waitlist.length));
  const fixed = candidateIds[0];
  const others = candidateIds.slice(1);

  const tryGroup = (ids: string[]) => {
    const court = createCourtMatchFromIds(courtId, ids, players, history);
    if (!court) return null;
    const used = new Set(ids);
    return {
      court,
      waitlist: waitlist.filter((id) => !used.has(id)),
    };
  };

  for (let i = 0; i < others.length; i++) {
    for (let j = i + 1; j < others.length; j++) {
      for (let k = j + 1; k < others.length; k++) {
        const ids = [fixed, others[i], others[j], others[k]];
        const res = tryGroup(ids);
        if (res) return res;
      }
    }
  }

  const first4 = waitlist.slice(0, 4);
  return tryGroup(first4) ?? { court: null, waitlist };
}

export function predictUpcomingCourts(
  waitlist: string[],
  players: Player[],
  history: RoundRecord[],
  maxCourts: number
): CourtMatch[] {
  if (maxCourts <= 0 || waitlist.length < 4) return [];

  let queue = [...waitlist];
  const predictions: CourtMatch[] = [];

  for (let i = 0; i < maxCourts && queue.length >= 4; i++) {
    const result = pickNextCourtFromWaitlist(i + 1, queue, players, history);
    if (!result.court) break;
    predictions.push(result.court);
    queue = result.waitlist;
  }

  return predictions;
}
