/** Swap or assign a player at a waitlist position (used for Next Up editing). */
export function replaceWaitlistAt(
  waitlist: string[],
  index: number,
  newPlayerId: string
): string[] {
  if (index < 0 || index >= waitlist.length) return waitlist;
  const oldId = waitlist[index];
  if (oldId === newPlayerId) return waitlist;

  const result = [...waitlist];
  const existingIndex = result.indexOf(newPlayerId);
  if (existingIndex >= 0) {
    result[existingIndex] = oldId;
  }
  result[index] = newPlayerId;
  return result;
}
