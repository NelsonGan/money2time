/**
 * The setting a page is about to be opened for, by its label. The settings
 * search leaves it here; the page takes it as it mounts, scrolls to that row
 * and lights it up. Dropped when no page takes it soon.
 */
const TTL_MS = 3000;

let waiting: { label: string; at: number } | null = null;

export function setSettingToShow(label: string, now = Date.now()) {
  waiting = { label, at: now };
}

export function takeSettingToShow(now = Date.now()): string | null {
  const taken = waiting;
  waiting = null;
  return taken && now - taken.at <= TTL_MS ? taken.label : null;
}
