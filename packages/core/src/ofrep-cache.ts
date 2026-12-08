import type {
  CachedFlagEntry,
  FlagValue,
  FlagValueType,
  OfrepCacheSnapshot,
} from './types.js';

const OFREP_CACHE_KEY_PREFIX = /^ofrep-web-provider:v\d+:/;

function inferValueType(value: unknown): FlagValueType {
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return 'number';
  return 'object';
}

function parseCachedFlags(raw: unknown): Record<string, CachedFlagEntry> {
  const result: Record<string, CachedFlagEntry> = {};
  if (!raw || typeof raw !== 'object') return result;

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (item && typeof item === 'object' && 'key' in item) {
        const entry = item as Record<string, unknown>;
        const key = String(entry['key']);
        const value = entry['value'] as FlagValue;
        result[key] = {
          key,
          value,
          valueType: inferValueType(value),
          variant: typeof entry['variant'] === 'string' ? entry['variant'] : undefined,
          reason: typeof entry['reason'] === 'string' ? entry['reason'] : undefined,
        };
      }
    }
    return result;
  }

  for (const [key, item] of Object.entries(raw as Record<string, unknown>)) {
    if (item && typeof item === 'object' && 'value' in item) {
      const entry = item as Record<string, unknown>;
      const value = entry['value'] as FlagValue;
      result[key] = {
        key,
        value,
        valueType: inferValueType(value),
        variant: typeof entry['variant'] === 'string' ? entry['variant'] : undefined,
        reason: typeof entry['reason'] === 'string' ? entry['reason'] : undefined,
      };
    } else {
      const value = item as FlagValue;
      result[key] = {
        key,
        value,
        valueType: inferValueType(value),
      };
    }
  }

  return result;
}

export function readOfrepCacheSnapshot(
  storage: Storage | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined,
): OfrepCacheSnapshot | null {
  if (!storage) return null;

  const matchingKeys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && OFREP_CACHE_KEY_PREFIX.test(key)) {
      matchingKeys.push(key);
    }
  }

  if (matchingKeys.length === 0) return null;

  let latest: OfrepCacheSnapshot | null = null;
  let latestWrittenAt = -1;

  for (const key of matchingKeys) {
    const raw = storage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const rawWrittenAt = parsed['writtenAt'];
      const writtenAt =
        typeof rawWrittenAt === 'number'
          ? rawWrittenAt
          : typeof rawWrittenAt === 'string'
            ? Date.parse(rawWrittenAt) || 0
            : 0;
      const etag =
        typeof parsed['etag'] === 'string' ? parsed['etag'] : undefined;
      const flags = parseCachedFlags(parsed['flags'] ?? parsed['data']);

      if (!latest || writtenAt >= latestWrittenAt) {
        latestWrittenAt = writtenAt;
        latest = {
          storageKey: key,
          etag,
          writtenAt: writtenAt || undefined,
          flags,
          partitionCount: matchingKeys.length,
        };
      }
    } catch {
      // Ignore corrupted cache entries
    }
  }

  return latest;
}

export function clearOfrepCacheStorage(
  storage: Storage | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined,
): number {
  if (!storage) return 0;

  const keysToRemove: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && OFREP_CACHE_KEY_PREFIX.test(key)) {
      keysToRemove.push(key);
    }
  }

  for (const key of keysToRemove) {
    storage.removeItem(key);
  }

  return keysToRemove.length;
}
