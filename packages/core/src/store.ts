import type {
  ContextPreset,
  DevtoolsSnapshot,
  EvaluationContext,
  EvaluationHistoryEntry,
  FlagRecord,
  FlagValue,
  FlagValueType,
  LocalOverrideEntry,
  OfrepCacheSnapshot,
  ProviderHealthStatus,
  SimulatedFault,
  TimelineEvent,
} from './types.js';

const MAX_HISTORY_PER_FLAG = 50;
const MAX_TIMELINE_EVENTS = 200;

export interface EvaluationInput {
  flagKey: string;
  valueType: FlagValueType;
  value: FlagValue;
  defaultValue?: FlagValue;
  variant?: string;
  reason?: string;
  errorCode?: string;
  errorMessage?: string;
  overridden?: boolean;
  timestamp?: number;
}

export class DevtoolsStore {
  private snapshot: DevtoolsSnapshot;
  private listeners = new Set<() => void>();

  constructor(initial?: Partial<DevtoolsSnapshot>) {
    this.snapshot = {
      flags: {},
      timeline: [],
      providerStatus: 'unknown',
      context: {},
      contextVersion: 0,
      cache: null,
      overrides: {},
      presets: [],
      fullMode: false,
      simulatedFault: 'none',
      ...initial,
    };
  }

  getSnapshot = (): DevtoolsSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private setSnapshot(next: DevtoolsSnapshot): void {
    this.snapshot = next;
    this.emit();
  }

  recordEvaluation(input: EvaluationInput): void {
    const timestamp = input.timestamp ?? Date.now();
    const existing = this.snapshot.flags[input.flagKey];
    const isIssue =
      Boolean(input.errorCode) || input.reason === 'ERROR';
    const isOverridden =
      Boolean(input.overridden) || Boolean(this.snapshot.overrides[input.flagKey]);

    const historyEntry: EvaluationHistoryEntry = {
      value: input.value,
      defaultValue: input.defaultValue,
      variant: input.variant,
      reason: input.reason,
      errorCode: input.errorCode,
      errorMessage: input.errorMessage,
      timestamp,
      overridden: isOverridden,
    };

    const prevHistory = existing ? existing.history : [];
    const nextHistory = [historyEntry, ...prevHistory].slice(0, MAX_HISTORY_PER_FLAG);

    const nextRecord: FlagRecord = {
      flagKey: input.flagKey,
      valueType: input.valueType,
      value: input.value,
      defaultValue: input.defaultValue,
      variant: input.variant,
      reason: input.reason,
      errorCode: input.errorCode,
      errorMessage: input.errorMessage,
      count: (existing ? existing.count : 0) + 1,
      lastEvaluatedAt: timestamp,
      status: isIssue ? 'issue' : 'active',
      overridden: isOverridden,
      history: nextHistory,
    };

    this.setSnapshot({
      ...this.snapshot,
      flags: {
        ...this.snapshot.flags,
        [input.flagKey]: nextRecord,
      },
    });
  }

  setCache(cache: OfrepCacheSnapshot | null): void {
    const nextFlags: Record<string, FlagRecord> = {};

    // Keep all evaluated (active/issue) flags
    for (const [key, record] of Object.entries(this.snapshot.flags)) {
      if (record.status !== 'unused') {
        nextFlags[key] = record;
      }
    }

    // Merge cached flags that haven't been evaluated yet as Unused Flag entries
    if (cache) {
      for (const [key, cached] of Object.entries(cache.flags)) {
        if (!nextFlags[key]) {
          nextFlags[key] = {
            flagKey: key,
            valueType: cached.valueType,
            value: cached.value,
            variant: cached.variant,
            reason: cached.reason,
            count: 0,
            status: 'unused',
            overridden: Boolean(this.snapshot.overrides[key]),
            history: [],
          };
        }
      }
    }

    this.setSnapshot({
      ...this.snapshot,
      cache,
      flags: nextFlags,
    });
  }

  setOverrides(overrides: Record<string, LocalOverrideEntry>): void {
    const nextFlags: Record<string, FlagRecord> = {};
    for (const [key, record] of Object.entries(this.snapshot.flags)) {
      nextFlags[key] = {
        ...record,
        overridden: Boolean(overrides[key]),
      };
    }

    this.setSnapshot({
      ...this.snapshot,
      overrides,
      flags: nextFlags,
    });
  }

  setFullMode(fullMode: boolean, ofrepUrl?: string): void {
    this.setSnapshot({
      ...this.snapshot,
      fullMode,
      ofrepUrl: ofrepUrl ?? this.snapshot.ofrepUrl,
    });
  }

  setSimulatedFault(simulatedFault: SimulatedFault): void {
    this.setSnapshot({
      ...this.snapshot,
      simulatedFault,
    });
  }

  setProviderStatus(providerStatus: ProviderHealthStatus): void {
    this.setSnapshot({
      ...this.snapshot,
      providerStatus,
    });
  }

  setContext(context: EvaluationContext, bumpVersion = true): void {
    this.setSnapshot({
      ...this.snapshot,
      context: { ...context },
      contextVersion: bumpVersion
        ? this.snapshot.contextVersion + 1
        : this.snapshot.contextVersion,
    });
  }

  setPresets(presets: ContextPreset[]): void {
    this.setSnapshot({
      ...this.snapshot,
      presets,
    });
  }

  appendTimeline(event: TimelineEvent): void {
    const nextTimeline = [event, ...this.snapshot.timeline].slice(
      0,
      MAX_TIMELINE_EVENTS,
    );
    this.setSnapshot({
      ...this.snapshot,
      timeline: nextTimeline,
    });
  }

  clearTimeline(): void {
    this.setSnapshot({
      ...this.snapshot,
      timeline: [],
    });
  }
}
