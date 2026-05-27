import type { SessionState, CourtMatch } from "./types";
import { getCourtFormat } from "./types";
import { MOCK_PLAYERS } from "./mockData";

function migrateCourt(
  court: CourtMatch & { format?: CourtMatch["format"] },
  players: SessionState["players"]
): CourtMatch {
  if (court.format) return court as CourtMatch;
  const ids = [...court.team1, ...court.team2];
  const genders = ids
    .map((id) => players.find((p) => p.id === id)?.gender)
    .filter(Boolean) as SessionState["players"][0]["gender"][];
  const format = getCourtFormat(genders) ?? "coed";
  const winner =
    court.winner === "team1" || court.winner === "team2"
      ? court.winner
      : null;
  return {
    courtId: court.courtId,
    format,
    team1: court.team1,
    team2: court.team2,
    winner,
    scoreTeam1:
      typeof (court as any).scoreTeam1 === "number" ? (court as any).scoreTeam1 : null,
    scoreTeam2:
      typeof (court as any).scoreTeam2 === "number" ? (court as any).scoreTeam2 : null,
  };
}

export function migrateState(state: SessionState): SessionState {
  return {
    ...state,
    courts: state.courts.map((c) => migrateCourt(c, state.players)),
    history: state.history.map((r) => ({
      ...r,
      courts: r.courts.map((c) => migrateCourt(c, state.players)),
    })),
  };
}

const STORAGE_KEY = "pickleball-round-robin-session";

export function createInitialState(): SessionState {
  const checkedInIds = MOCK_PLAYERS.filter((p) => p.checkedIn).map((p) => p.id);
  return {
    players: MOCK_PLAYERS,
    numCourts: 2,
    waitlist: checkedInIds,
    courts: [],
    roundNumber: 0,
    history: [],
    sessionStarted: false,
  };
}

export function loadSession(): SessionState {
  if (typeof window === "undefined") return createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return migrateState(JSON.parse(raw) as SessionState);
  } catch {
    return createInitialState();
  }
}

export function saveSession(state: SessionState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
