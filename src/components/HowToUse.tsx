"use client";

import { useState } from "react";

export function HowToUse() {
  const [open, setOpen] = useState(false);

  return (
    <section className="card">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-sm font-medium text-ink">How to use</span>
        <span className="text-sm font-bold text-ink-muted">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="space-y-4 border-t border-surface-border px-4 pb-4 pt-3 text-sm leading-relaxed text-ink">
          <p>
            <strong className="text-ink">Check in</strong> players with the
            toggle, then <strong className="text-ink">Begin session</strong>.
          </p>
          <p>
            <strong className="text-brand">Generate first matches</strong>{" "}
            assigns players to all courts fairly.
          </p>
          <p>
            Use <strong className="text-brand">Edit</strong> on <em>Next up</em> to
            change who plays next.
          </p>
          <p>
            When a game finishes, enter the <strong className="text-ink">scores</strong>,
            then tap <strong className="text-ink">End (Team 1 wins)</strong> or{" "}
            <strong className="text-ink">End (Team 2 wins)</strong>. The app
            immediately sends those 4 players to the back of the queue and
            fills the opened court from the front of <em>Next up</em>.
          </p>
          <p>
            To prevent “line cutting”, you can schedule a{" "}
            <strong className="text-brand">Custom match</strong> below. It gets
            inserted into the queue fairly.
          </p>
        </div>
      )}
    </section>
  );
}
