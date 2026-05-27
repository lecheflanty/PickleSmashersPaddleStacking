"use client";

export function OnlineBanner() {
  const isLocal =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");

  if (isLocal) return null;

  return (
    <p className="text-center text-sm font-medium text-ink-muted">
      Bookmark this page for quick access on any device.
    </p>
  );
}
