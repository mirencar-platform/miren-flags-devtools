import { OpenFeature, type EvaluationContext, type Hook } from '@openfeature/web-sdk';
import { loadContextPresets, saveContextPresets } from './context.js';
import { attachProviderEventListeners } from './events.js';
import { createEvaluationHook } from './hook.js';
import { clearOfrepCacheStorage, readOfrepCacheSnapshot } from './ofrep-cache.js';
import {
  getRegisteredProviderHandle,
  subscribeProviderRegistry,
} from './provider-wrapper.js';
import { DevtoolsStore } from './store.js';
import type {
  ContextPreset,
  FlagValue,
  FlagValueType,
  MirenDevtoolsController,
  MirenDevtoolsControllerOptions,
  SimulatedFault,
} from './types.js';

export function createMirenDevtoolsController(
  options: MirenDevtoolsControllerOptions = {},
): MirenDevtoolsController {
  const store = new DevtoolsStore({
    ofrepUrl: options.ofrepUrl,
    context: OpenFeature.getContext(options.domain),
    presets: loadContextPresets(),
  });

  let attached = false;
  let hook: Hook | null = null;
  let unsubEvents: (() => void) | null = null;
  let unsubRegistry: (() => void) | null = null;

  const syncProviderHandle = (): void => {
    const handle = getRegisteredProviderHandle(options.domain);
    if (handle) {
      store.setFullMode(true, handle.ofrepUrl ?? options.ofrepUrl);
      store.setOverrides(handle.getOverrides());
      store.setSimulatedFault(handle.getSimulatedFault());
    } else {
      store.setFullMode(false, options.ofrepUrl);
    }
  };

  const refreshCache = (): void => {
    store.setCache(readOfrepCacheSnapshot());
  };

  const attach = (): void => {
    if (attached) return;
    attached = true;

    hook = createEvaluationHook(store, options.domain);
    OpenFeature.addHooks(hook);

    unsubEvents = attachProviderEventListeners(
      store,
      options.domain,
      refreshCache,
    );
    unsubRegistry = subscribeProviderRegistry(syncProviderHandle);

    store.setContext(OpenFeature.getContext(options.domain), false);
    store.setPresets(loadContextPresets());
    syncProviderHandle();
    refreshCache();
  };

  const detach = (): void => {
    if (!attached) return;
    attached = false;
    unsubEvents?.();
    unsubEvents = null;
    unsubRegistry?.();
    unsubRegistry = null;
    hook = null;
  };

  return {
    attach,
    detach,
    getSnapshot: store.getSnapshot,
    subscribe: store.subscribe,
    refreshCache,
    clearOfrepCache: () => {
      const removed = clearOfrepCacheStorage();
      store.setCache(null);
      store.appendTimeline({
        id: `evt-${Date.now()}-cache-clear`,
        type: 'CacheCleared',
        timestamp: Date.now(),
        message: `Cleared ${removed} OFREP cache partition(s)`,
      });
    },
    applyContext: async (context: EvaluationContext) => {
      if (options.domain) {
        await OpenFeature.setContext(options.domain, context);
      } else {
        await OpenFeature.setContext(context);
      }
      store.setContext(OpenFeature.getContext(options.domain), true);
    },
    savePreset: (name: string, context: EvaluationContext): ContextPreset => {
      const preset: ContextPreset = {
        id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim(),
        context: { ...context },
        createdAt: Date.now(),
      };
      const next = [preset, ...store.getSnapshot().presets];
      saveContextPresets(next);
      store.setPresets(next);
      return preset;
    },
    deletePreset: (id: string) => {
      const next = store.getSnapshot().presets.filter((p) => p.id !== id);
      saveContextPresets(next);
      store.setPresets(next);
    },
    setOverride: (
      flagKey: string,
      valueType: FlagValueType,
      value: FlagValue,
    ): boolean => {
      const handle = getRegisteredProviderHandle(options.domain);
      if (!handle) return false;
      handle.setOverride(flagKey, valueType, value);
      store.setOverrides(handle.getOverrides());
      return true;
    },
    clearOverride: (flagKey: string): boolean => {
      const handle = getRegisteredProviderHandle(options.domain);
      if (!handle) return false;
      handle.clearOverride(flagKey);
      store.setOverrides(handle.getOverrides());
      return true;
    },
    clearAllOverrides: (): boolean => {
      const handle = getRegisteredProviderHandle(options.domain);
      if (!handle) return false;
      handle.clearAllOverrides();
      store.setOverrides(handle.getOverrides());
      return true;
    },
    simulateFault: (fault: SimulatedFault): boolean => {
      const handle = getRegisteredProviderHandle(options.domain);
      if (!handle) return false;
      handle.simulateFault(fault);
      store.setSimulatedFault(fault);
      return true;
    },
    forceRefetch: async (): Promise<boolean> => {
      const handle = getRegisteredProviderHandle(options.domain);
      if (!handle) return false;
      await handle.forceRefetch();
      refreshCache();
      return true;
    },
    clearTimeline: () => store.clearTimeline(),
  };
}
