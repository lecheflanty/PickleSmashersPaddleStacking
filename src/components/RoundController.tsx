import type { CourtMatch } from "@/lib/types";

interface RoundControllerProps {
  roundNumber: number;
  courts: CourtMatch[];
  onGenerateFirstRound: () => void;
  checkedInCount: number;
  courtCapacity: number;
}

export function RoundController({
  roundNumber,
  courts,
  onGenerateFirstRound,
  checkedInCount,
  courtCapacity,
}: RoundControllerProps) {
  const canFill = checkedInCount >= 4;
  const needsFirstRound = courts.length === 0 && roundNumber === 0;

  return (
    <div className="card sticky bottom-4 z-20 p-4 sm:static">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-ink-muted">Round</p>
          <p className="text-2xl font-semibold tracking-tight text-ink">
            {roundNumber === 0 ? "—" : roundNumber}
          </p>
        </div>
        <div className="text-right text-xs font-medium text-ink-muted">
          <p>
            <span className="font-medium text-ink">{checkedInCount}</span> in
          </p>
          <p>
            <span className="font-medium text-ink">{courtCapacity}</span> slots
          </p>
        </div>
      </div>

      {needsFirstRound ? (
        <button
          type="button"
          onClick={onGenerateFirstRound}
          disabled={!canFill}
          className="btn-primary w-full py-3 text-base disabled:cursor-not-allowed disabled:opacity-40"
        >
          Generate first matches
        </button>
      ) : (
        <div className="text-center text-xs font-semibold text-ink-muted">
          No global “Next round” — use End Match on each court.
        </div>
      )}

      {!canFill && needsFirstRound && (
        <p className="mt-2 text-center text-xs text-red-600">
          Need at least 4 checked-in players
        </p>
      )}
    </div>
  );
}
