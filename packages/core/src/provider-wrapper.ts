import {
  ErrorCode,
  OpenFeature,
  OpenFeatureEventEmitter,
  ProviderEvents,
  type EvaluationContext,
  type FlagValue,
  type FlagValueType,
  type JsonValue,
  type Logger,
  type Provider,
  type ResolutionDetails,
} from '@openfeature/web-sdk';
import { loadOverrides, saveOverrides } from './overrides.js';
import type {
  LocalOverrideEntry,
  MirenDevtoolsProviderHandle,
  SimulatedFault,
} from './types.js';

export interface WithMirenDevtoolsOptions {
  domain?: string;
  ofrepUrl?: string;
}

const DEFAULT_DOMAIN_KEY = '__default__';
const registry = new Map<string, MirenDevtoolsProviderHandle>();
const registryListeners = new Set<() => void>();

export function getRegisteredProviderHandle(
  domain?: string,
): MirenDevtoolsProviderHandle | undefined {
  return registry.get(domain ?? DEFAULT_DOMAIN_KEY);
}

export function subscribeProviderRegistry(listener: () => void): () => void {
  registryListeners.add(listener);
  return () => {
    registryListeners.delete(listener);
  };
}

export function clearProviderRegistry(): void {
  registry.clear();
}

function notifyRegistry(): void {
  for (const listener of registryListeners) {
    listener();
  }
}

export function withMirenDevtools<T extends Provider>(
  provider: T,
  options: WithMirenDevtoolsOptions = {},
): T {
  const domainKey = options.domain ?? DEFAULT_DOMAIN_KEY;
  let overrides: Record<string, LocalOverrideEntry> = loadOverrides();
  let simulatedFault: SimulatedFault = 'none';

  const events = provider.events ?? new OpenFeatureEventEmitter();

  const emitConfigChanged = (flagsChanged: string[]) => {
    events.emit(ProviderEvents.ConfigurationChanged, {
      flagsChanged,
      message: 'Local Override updated in Miren Flags DevTools',
    });
  };

  const handle: MirenDevtoolsProviderHandle = {
    domain: options.domain,
    ofrepUrl: options.ofrepUrl,
    getOverrides: () => ({ ...overrides }),
    setOverride: (flagKey: string, valueType: FlagValueType, value: FlagValue) => {
      overrides = {
        ...overrides,
        [flagKey]: {
          flagKey,
          valueType,
          value,
          updatedAt: Date.now(),
        },
      };
      saveOverrides(overrides);
      emitConfigChanged([flagKey]);
    },
    clearOverride: (flagKey: string) => {
      if (!overrides[flagKey]) return;
      const next = { ...overrides };
      delete next[flagKey];
      overrides = next;
      saveOverrides(overrides);
      emitConfigChanged([flagKey]);
    },
    clearAllOverrides: () => {
      const keys = Object.keys(overrides);
      if (keys.length === 0) return;
      overrides = {};
      saveOverrides(overrides);
      emitConfigChanged(keys);
    },
    getSimulatedFault: () => simulatedFault,
    simulateFault: (fault: SimulatedFault) => {
      simulatedFault = fault;
      if (fault === 'stale') {
        events.emit(ProviderEvents.Stale, {
          message: 'Simulated Stale state via Miren Flags DevTools',
        });
      } else if (fault === 'error') {
        events.emit(ProviderEvents.Error, {
          message: 'Simulated Error state via Miren Flags DevTools',
          errorCode: ErrorCode.GENERAL,
        });
      } else {
        events.emit(ProviderEvents.Ready, {
          message: 'Restored normal state via Miren Flags DevTools',
        });
      }
    },
    forceRefetch: async () => {
      const ctx = OpenFeature.getContext(options.domain);
      if (typeof provider.onContextChange === 'function') {
        events.emit(ProviderEvents.Reconciling, {
          message: 'Force Refetch triggered via Miren Flags DevTools',
        });
        await provider.onContextChange(ctx, ctx);
        events.emit(ProviderEvents.Ready, {
          message: 'Force Refetch completed',
        });
      } else {
        events.emit(ProviderEvents.ConfigurationChanged, {
          message: 'Force Refetch triggered via Miren Flags DevTools',
        });
      }
    },
  };

  registry.set(domainKey, handle);
  notifyRegistry();

  function resolveWithInterception<V extends FlagValue>(
    flagKey: string,
    defaultValue: V,
    expectedType: FlagValueType,
    delegate: () => ResolutionDetails<V>,
  ): ResolutionDetails<V> {
    if (simulatedFault === 'error') {
      return {
        value: defaultValue,
        reason: 'ERROR',
        errorCode: ErrorCode.GENERAL,
        errorMessage: 'Simulated error by Miren Flags DevTools',
      };
    }

    const override = overrides[flagKey];
    if (override && override.valueType === expectedType) {
      return {
        value: override.value as V,
        variant: 'local-override',
        reason: 'STATIC',
        flagMetadata: { mirenDevtoolsOverride: true },
      };
    }

    const result = delegate();
    if (simulatedFault === 'stale') {
      return {
        ...result,
        reason: 'STALE',
      };
    }
    return result;
  }

  const decorated: Provider = {
    metadata: provider.metadata,
    hooks: provider.hooks,
    events,
    initialize: provider.initialize?.bind(provider),
    onClose: provider.onClose?.bind(provider),
    onContextChange: provider.onContextChange?.bind(provider),
    resolveBooleanEvaluation(
      flagKey: string,
      defaultValue: boolean,
      context: EvaluationContext,
      logger: Logger,
    ): ResolutionDetails<boolean> {
      return resolveWithInterception(flagKey, defaultValue, 'boolean', () =>
        provider.resolveBooleanEvaluation(flagKey, defaultValue, context, logger),
      );
    },
    resolveStringEvaluation(
      flagKey: string,
      defaultValue: string,
      context: EvaluationContext,
      logger: Logger,
    ): ResolutionDetails<string> {
      return resolveWithInterception(flagKey, defaultValue, 'string', () =>
        provider.resolveStringEvaluation(flagKey, defaultValue, context, logger),
      );
    },
    resolveNumberEvaluation(
      flagKey: string,
      defaultValue: number,
      context: EvaluationContext,
      logger: Logger,
    ): ResolutionDetails<number> {
      return resolveWithInterception(flagKey, defaultValue, 'number', () =>
        provider.resolveNumberEvaluation(flagKey, defaultValue, context, logger),
      );
    },
    resolveObjectEvaluation<U extends JsonValue>(
      flagKey: string,
      defaultValue: U,
      context: EvaluationContext,
      logger: Logger,
    ): ResolutionDetails<U> {
      return resolveWithInterception(flagKey, defaultValue, 'object', () =>
        provider.resolveObjectEvaluation(flagKey, defaultValue, context, logger),
      );
    },
  };

  return decorated as T;
}
