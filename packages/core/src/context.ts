import type {
  ContextPreset,
  EvaluationContext,
  StandardContext,
} from './types.js';

export const PRESETS_STORAGE_KEY = 'miren-flags-devtools:context-presets';

export const STANDARD_CONTEXT_KEYS = [
  'targetingKey',
  'platform',
  'appVersion',
  'osVersion',
  'deviceId',
  'locale',
] as const;

export function splitEvaluationContext(context: EvaluationContext): {
  standard: StandardContext;
  extra: Record<string, unknown>;
} {
  const standard: StandardContext = {};
  const extra: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(context)) {
    if (
      (STANDARD_CONTEXT_KEYS as readonly string[]).includes(key) &&
      typeof value === 'string'
    ) {
      standard[key as keyof StandardContext] = value;
    } else if (value !== undefined) {
      extra[key] = value;
    }
  }

  return { standard, extra };
}

export function buildEvaluationContext(
  standard: StandardContext,
  extra: Record<string, unknown> = {},
): EvaluationContext {
  const result: Record<string, unknown> = { ...extra };

  for (const key of STANDARD_CONTEXT_KEYS) {
    const raw = standard[key];
    if (typeof raw === 'string' && raw.trim() !== '') {
      result[key] = raw.trim();
    } else {
      delete result[key];
    }
  }

  return result as EvaluationContext;
}

export function loadContextPresets(
  storage: Storage | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined,
): ContextPreset[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ContextPreset[]) : [];
  } catch {
    return [];
  }
}

export function saveContextPresets(
  presets: ContextPreset[],
  storage: Storage | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined,
): void {
  if (!storage) return;
  try {
    storage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage quota errors
  }
}
