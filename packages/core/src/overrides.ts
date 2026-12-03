import type { LocalOverrideEntry } from './types.js';

export const OVERRIDES_STORAGE_KEY = 'miren-flags-devtools:overrides';

export function loadOverrides(
  storage: Storage | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined,
): Record<string, LocalOverrideEntry> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, LocalOverrideEntry>;
  } catch {
    return {};
  }
}

export function saveOverrides(
  overrides: Record<string, LocalOverrideEntry>,
  storage: Storage | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined,
): void {
  if (!storage) return;
  try {
    if (Object.keys(overrides).length === 0) {
      storage.removeItem(OVERRIDES_STORAGE_KEY);
    } else {
      storage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
    }
  } catch {
    // Ignore storage quota errors
  }
}
