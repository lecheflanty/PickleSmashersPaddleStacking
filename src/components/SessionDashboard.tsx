"use client";

import { useSession } from "@/hooks/useSession";
import { CourtSetup } from "./CourtSetup";
import { ActiveCourts } from "./ActiveCourts";
import { QueuePanels } from "./QueuePanels";
import { RoundController } from "./RoundController";
import { PlayerManagement } from "./PlayerManagement";
import { HowToUse } from "./HowToUse";
import { OnlineBanner } from "./OnlineBanner";
import { RoundResults } from "./RoundResults";
import { CustomMatchScheduler } from "./CustomMatchScheduler";

export function SessionDashboard() {
  const {
    state,
    hydrated,
    playerMap,
    nextUp,
    generalWaitlist,
    upcomingCourts,
    startSession,
    generateFirstRound,
    toggleCheckIn,
    addPlayer,
    updatePlayer,
    removePlayer,
    importCSV,
    exportCSV,
    resetSession,
    setNumCourts,
    endMatch,
    exportSessionBackup,
    importSessionBackup,
    replaceWaitlistPlayer,
    scheduleCustomMatch,
  } = useSession();

  if (!hydrated || !state) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-surface-border border-t-brand" />
      </div>
    );
  }

  const checkedInCount = state.players.filter((p) => p.checkedIn).length;
  const courtCapacity = state.numCourts * 4;

  return (
    <div className="space-y-5">
      <OnlineBanner />

      {!state.sessionStarted ? (
        <>
          <CourtSetup onStart={startSession} />
          <HowToUse />
          <PlayerManagement
            players={state.players}
            onToggleCheckIn={toggleCheckIn}
            onAddPlayer={addPlayer}
            onUpdatePlayer={updatePlayer}
            onRemovePlayer={removePlayer}
            onImportCSV={importCSV}
            onExportCSV={exportCSV}
            onExportBackup={exportSessionBackup}
            onImportBackup={importSessionBackup}
          />
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-ink-muted">Live session</p>
              <p className="text-sm font-semibold text-ink">
                {state.numCourts} courts · {checkedInCount} players
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={state.numCourts}
                onChange={(e) => setNumCourts(Number(e.target.value))}
                className="input-minimal w-auto py-1.5 text-xs"
                aria-label="Number of courts"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} courts
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={resetSession}
                className="btn-secondary py-1.5 text-xs"
              >
                Reset
              </button>
            </div>
          </div>

          <RoundController
            roundNumber={state.roundNumber}
            courts={state.courts}
            onGenerateFirstRound={generateFirstRound}
            checkedInCount={checkedInCount}
            courtCapacity={courtCapacity}
          />

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <ActiveCourts
                courts={state.courts}
                playerMap={playerMap}
                numCourts={state.numCourts}
                onEndMatch={endMatch}
              />
              <QueuePanels
                nextUp={nextUp}
                generalWaitlist={generalWaitlist}
                upcomingCourts={upcomingCourts}
                playerMap={playerMap}
                players={state.players}
                onReplaceWaitlistPlayer={replaceWaitlistPlayer}
              />

              <CustomMatchScheduler
                waitlist={state.waitlist}
                players={state.players}
                onScheduleCustomMatch={scheduleCustomMatch}
              />
            </div>
            <div className="space-y-5">
              <PlayerManagement
                players={state.players}
                onToggleCheckIn={toggleCheckIn}
                onAddPlayer={addPlayer}
                onUpdatePlayer={updatePlayer}
                onRemovePlayer={removePlayer}
                onImportCSV={importCSV}
                onExportCSV={exportCSV}
                onExportBackup={exportSessionBackup}
                onImportBackup={importSessionBackup}
              />
              {state.history.length > 0 && (
                <RoundResults history={state.history} playerMap={playerMap} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
