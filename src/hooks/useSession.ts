"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  CourtMatch,
  Gender,
  Player,
  SessionState,
  SkillLevel,
  WinningTeam,
} from "@/lib/types";
import {
  generateRound,
  getGeneralWaitlist,
  getNextUp,
  pickNextCourtFromWaitlist,
  predictUpcomingCourts,
  rebuildWaitlistOnCheckIn,
  removeFromWaitlist,
} from "@/lib/matchmaking";
import { replaceWaitlistAt } from "@/lib/waitlist";
import {
  clearSession,
  createInitialState,
  loadSession,
  migrateState,
  saveSession,
} from "@/lib/storage";
import {
  downloadCSV,
  downloadFile,
  exportSessionCSV,
  parseReclubCSV,
} from "@/lib/csv";

export function useSession() {
  const [state, setState] = useState<SessionState | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadSession());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && state) saveSession(state);
  }, [state, hydrated]);

  const update = useCallback((fn: (s: SessionState) => SessionState) => {
    setState((prev) => (prev ? fn(prev) : prev));
  }, []);

  const playerMap = useMemo(() => {
    return state
      ? new Map(state.players.map((p) => [p.id, p]))
      : new Map<string, Player>();
  }, [state]);

  const nextUp = state ? getNextUp(state.waitlist, state.numCourts) : [];
  const generalWaitlist = state
    ? getGeneralWaitlist(state.waitlist, nextUp)
    : [];
  const upcomingCourts = useMemo(() => {
    if (!state) return [];
    const maxPreviews = Math.min(
      state.numCourts,
      Math.floor(state.waitlist.length / 4)
    );
    return predictUpcomingCourts(
      state.waitlist,
      state.players,
      state.history,
      maxPreviews
    );
  }, [state]);

  const startSession = useCallback(
    (numCourts: number) => {
      update((s) => {
        const checkedInIds = s.players
          .filter((p) => p.checkedIn)
          .map((p) => p.id);
        return {
          ...s,
          numCourts,
          waitlist: checkedInIds,
          courts: [],
          roundNumber: 0,
          history: [],
          sessionStarted: true,
        };
      });
    },
    [update]
  );

  const generateFirstRound = useCallback(() => {
    update((s) => {
      const result = generateRound(s.players, s.waitlist, s.numCourts, [], []);
      return {
        ...s,
        courts: result.courts,
        waitlist: result.waitlist,
        // History starts when games end; keep it empty here.
        history: [],
        roundNumber: 0,
      };
    });
  }, [update]);

  const endMatch = useCallback(
    (
      courtId: number,
      winner: WinningTeam,
      scoreTeam1: number | null,
      scoreTeam2: number | null
    ) => {
      update((s) => {
        const match = s.courts.find((c) => c.courtId === courtId);
        if (!match) return s;

        const endedPlayers = [...match.team1, ...match.team2];
        const checkedInSet = new Set(
          s.players.filter((p) => p.checkedIn).map((p) => p.id)
        );
        const endedCheckedInPlayers = endedPlayers.filter((id) =>
          checkedInSet.has(id)
        );

        const updatedCourt: CourtMatch = {
          ...match,
          winner,
          scoreTeam1,
          scoreTeam2,
        };

        const nextRoundNumber = s.roundNumber + 1;
        const historyEntry = {
          roundNumber: nextRoundNumber,
          courts: [updatedCourt],
          timestamp: Date.now(),
        };
        const history = [...s.history, historyEntry];

        const remainingCourts = s.courts
          .filter((c) => c.courtId !== courtId)
          .sort((a, b) => a.courtId - b.courtId);

        // Send the 4 finished players to the very back of the main waitlist.
        const waitlist = [
          ...s.waitlist,
          ...endedCheckedInPlayers.filter((id) => !s.waitlist.includes(id)),
        ];

        const assignment = pickNextCourtFromWaitlist(
          courtId,
          waitlist,
          s.players,
          history
        );

        const newCourts = assignment.court
          ? [...remainingCourts, assignment.court].sort(
              (a, b) => a.courtId - b.courtId
            )
          : remainingCourts;

        return {
          ...s,
          courts: newCourts,
          waitlist: assignment.waitlist,
          roundNumber: nextRoundNumber,
          history,
        };
      });
    },
    [update]
  );

  const toggleCheckIn = useCallback(
    (playerId: string) => {
      update((s) => {
        const player = s.players.find((p) => p.id === playerId);
        if (!player) return s;

        const newCheckedIn = !player.checkedIn;
        const onAnyCourt = s.courts.some((c) => {
          const ids = [...c.team1, ...c.team2];
          return ids.includes(playerId);
        });

        // If a player is already on a court, only update their checked-in flag.
        // Do NOT add/remove them from the waitlist mid-game.
        let waitlist = s.waitlist;
        if (newCheckedIn && !onAnyCourt) {
          waitlist = rebuildWaitlistOnCheckIn(s.players, waitlist, playerId);
        } else if (!newCheckedIn && !onAnyCourt) {
          waitlist = removeFromWaitlist(waitlist, playerId);
        }

        const players = s.players.map((p) =>
          p.id === playerId ? { ...p, checkedIn: newCheckedIn } : p
        );

        return { ...s, players, waitlist };
      });
    },
    [update]
  );

  const addPlayer = useCallback(
    (name: string, skill: SkillLevel, gender: Gender) => {
      update((s) => ({
        ...s,
        players: [
          ...s.players,
          {
            id: `p-${Date.now()}`,
            name,
            skill,
            gender,
            checkedIn: false,
          },
        ],
      }));
    },
    [update]
  );

  const updatePlayer = useCallback(
    (
      id: string,
      updates: Partial<Pick<Player, "name" | "skill" | "gender">>
    ) => {
      update((s) => ({
        ...s,
        players: s.players.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      }));
    },
    [update]
  );

  const removePlayer = useCallback(
    (id: string) => {
      update((s) => ({
        ...s,
        players: s.players.filter((p) => p.id !== id),
        waitlist: removeFromWaitlist(s.waitlist, id),
        courts: s.courts
          .map((c) => {
            const ids = [...c.team1, ...c.team2];
            if (ids.includes(id)) return null;
            return c;
          })
          .filter(Boolean) as typeof s.courts,
      }));
    },
    [update]
  );

  const importCSV = useCallback(
    (text: string) => {
      const imported = parseReclubCSV(text);
      update((s) => ({
        ...s,
        players: [
          ...s.players,
          ...imported.map((p) => ({ ...p, checkedIn: false })),
        ],
      }));
    },
    [update]
  );

  const exportCSV = useCallback(() => {
    if (!state) return;
    const map = new Map(state.players.map((p) => [p.id, p]));
    const content = exportSessionCSV(state.players, state.courts, state.roundNumber, map);
    downloadCSV(`pickleball-session-r${state.roundNumber}-${Date.now()}.csv`, content);
  }, [state]);

  const exportSessionBackup = useCallback(() => {
    if (!state) return;
    downloadFile(
      `pickleball-backup-${Date.now()}.json`,
      JSON.stringify(state, null, 2),
      "application/json"
    );
  }, [state]);

  const importSessionBackup = useCallback((text: string) => {
    try {
      const parsed = JSON.parse(text) as SessionState;
      if (!parsed.players || !Array.isArray(parsed.players)) return;
      const migrated = migrateState({
        ...createInitialState(),
        ...parsed,
        sessionStarted: parsed.sessionStarted ?? false,
      });
      setState(migrated);
      saveSession(migrated);
    } catch {
      /* invalid file */
    }
  }, []);

  const resetSession = useCallback(() => {
    clearSession();
    setState(createInitialState());
  }, []);

  const setNumCourts = useCallback(
    (n: number) => {
      update((s) => ({ ...s, numCourts: n }));
    },
    [update]
  );

  const replaceWaitlistPlayer = useCallback(
    (index: number, newPlayerId: string) => {
      update((s) => ({
        ...s,
        waitlist: replaceWaitlistAt(s.waitlist, index, newPlayerId),
      }));
    },
    [update]
  );

  // Anti-cut: insert a specific custom 4-player group into the waitlist
  // so they play together without jumping ahead of the deepest selected player.
  const scheduleCustomMatch = useCallback(
    (selectedPlayerIds: string[]) => {
      update((s) => {
        if (selectedPlayerIds.length !== 4) return s;
        const uniq = new Set(selectedPlayerIds);
        if (uniq.size !== 4) return s;

        // Must be in the waiting queue (not currently on courts).
        const indices = selectedPlayerIds.map((id) => s.waitlist.indexOf(id));
        if (indices.some((i) => i < 0)) return s;

        const deepestIndex = Math.max(...indices);
        const insertionStart = Math.max(0, deepestIndex - 3);

        const selectedSet = new Set(selectedPlayerIds);
        const remaining = s.waitlist.filter((id) => !selectedSet.has(id));

        // Preserve their current relative order.
        const selectedOrdered = [...selectedPlayerIds].sort(
          (a, b) => s.waitlist.indexOf(a) - s.waitlist.indexOf(b)
        );

        const start = Math.min(insertionStart, remaining.length);
        const waitlist = [
          ...remaining.slice(0, start),
          ...selectedOrdered,
          ...remaining.slice(start),
        ];
        return { ...s, waitlist };
      });
    },
    [update]
  );

  return {
    state,
    hydrated,
    playerMap,
    nextUp,
    generalWaitlist,
    upcomingCourts,
    startSession,
    generateFirstRound,
    endMatch,
    toggleCheckIn,
    addPlayer,
    updatePlayer,
    removePlayer,
    importCSV,
    exportCSV,
    exportSessionBackup,
    importSessionBackup,
    resetSession,
    setNumCourts,
    replaceWaitlistPlayer,
    scheduleCustomMatch,
  };
}
