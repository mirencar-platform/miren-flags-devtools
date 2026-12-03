import type {
  EvaluationContext,
  FlagValue,
  FlagValueType,
  ProviderEvents,
} from '@openfeature/web-sdk';

export type { EvaluationContext, FlagValue, FlagValueType };

export type FlagRecordStatus = 'active' | 'unused' | 'issue';

export type ProviderHealthStatus =
  | 'synced'
  | 'stale'
  | 'reconciling'
  | 'error'
  | 'unknown';

export type MirenPlatform = 'web' | 'backend' | 'android' | 'ios';

export interface StandardContext {
  targetingKey?: string;
  platform?: MirenPlatform | string;
  appVersion?: string;
  osVersion?: string;
  deviceId?: string;
  locale?: string;
}

export interface ContextPreset {
  id: string;
  name: string;
  context: EvaluationContext;
  createdAt: number;
}

export interface EvaluationHistoryEntry {
  value: FlagValue;
  defaultValue?: FlagValue;
  variant?: string;
  reason?: string;
  errorCode?: string;
  errorMessage?: string;
  timestamp: number;
  overridden?: boolean;
}

export interface FlagRecord {
  flagKey: string;
  valueType: FlagValueType;
  value: FlagValue;
  defaultValue?: FlagValue;
  variant?: string;
  reason?: string;
  errorCode?: string;
  errorMessage?: string;
  count: number;
  lastEvaluatedAt?: number;
  status: FlagRecordStatus;
  overridden: boolean;
  history: EvaluationHistoryEntry[];
}

export interface TimelineEvent {
  id: string;
  type: ProviderEvents | 'OverrideChanged' | 'CacheCleared' | 'ForceRefetch';
  timestamp: number;
  message?: string;
  flagsChanged?: string[];
  errorCode?: string;
  diagnosticHint?: string;
}

export interface CachedFlagEntry {
  key: string;
  value: FlagValue;
  valueType: FlagValueType;
  variant?: string;
  reason?: string;
}

export interface OfrepCacheSnapshot {
  storageKey: string;
  etag?: string;
  writtenAt?: number;
  flags: Record<string, CachedFlagEntry>;
  partitionCount: number;
}

export interface LocalOverrideEntry {
  flagKey: string;
  valueType: FlagValueType;
  value: FlagValue;
  updatedAt: number;
}

export type SimulatedFault = 'none' | 'stale' | 'error';

export interface DevtoolsSnapshot {
  flags: Record<string, FlagRecord>;
  timeline: TimelineEvent[];
  providerStatus: ProviderHealthStatus;
  context: EvaluationContext;
  contextVersion: number;
  cache: OfrepCacheSnapshot | null;
  overrides: Record<string, LocalOverrideEntry>;
  presets: ContextPreset[];
  fullMode: boolean;
  simulatedFault: SimulatedFault;
  ofrepUrl?: string;
}

export interface MirenDevtoolsControllerOptions {
  domain?: string;
  ofrepUrl?: string;
}

export interface MirenDevtoolsProviderHandle {
  domain?: string;
  ofrepUrl?: string;
  getOverrides(): Record<string, LocalOverrideEntry>;
  setOverride(flagKey: string, valueType: FlagValueType, value: FlagValue): void;
  clearOverride(flagKey: string): void;
  clearAllOverrides(): void;
  getSimulatedFault(): SimulatedFault;
  simulateFault(fault: SimulatedFault): void;
  forceRefetch(): Promise<void>;
}

export interface MirenDevtoolsController {
  attach(): void;
  detach(): void;
  getSnapshot(): DevtoolsSnapshot;
  subscribe(listener: () => void): () => void;
  refreshCache(): void;
  clearOfrepCache(): void;
  applyContext(context: EvaluationContext): Promise<void>;
  savePreset(name: string, context: EvaluationContext): ContextPreset;
  deletePreset(id: string): void;
  setOverride(flagKey: string, valueType: FlagValueType, value: FlagValue): boolean;
  clearOverride(flagKey: string): boolean;
  clearAllOverrides(): boolean;
  simulateFault(fault: SimulatedFault): boolean;
  forceRefetch(): Promise<boolean>;
  clearTimeline(): void;
}
