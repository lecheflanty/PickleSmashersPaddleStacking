"use client";

import { useState } from "react";

interface CourtSetupProps {
  onStart: (numCourts: number) => void;
}

export function CourtSetup({ onStart }: CourtSetupProps) {
  const [courts, setCourts] = useState(2);

  return (
    <div className="card mx-auto max-w-sm p-6">
      <h2 className="text-center text-base font-semibold text-ink">
        Start session
      </h2>
      <p className="mt-1 text-center text-xs text-ink-muted">
        How many courts are available?
      </p>

      <div className="my-6 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => setCourts((c) => Math.max(1, c - 1))}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-border text-lg text-ink-muted hover:bg-surface-muted"
          aria-label="Decrease courts"
        >
          −
        </button>
        <span className="min-w-[2rem] text-center text-3xl font-semibold tabular-nums text-ink">
          {courts}
        </span>
        <button
          type="button"
          onClick={() => setCourts((c) => Math.min(12, c + 1))}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-border text-lg text-ink-muted hover:bg-surface-muted"
          aria-label="Increase courts"
        >
          +
        </button>
      </div>
      <p className="mb-6 text-center text-sm font-medium text-ink-muted">
        {courts * 4} players per round
      </p>

      <button type="button" onClick={() => onStart(courts)} className="btn-primary w-full">
        Begin session
      </button>
    </div>
  );
}
