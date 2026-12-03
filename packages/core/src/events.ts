import {
  OpenFeature,
  ProviderEvents,
  type EventDetails,
  type EventHandler,
} from '@openfeature/web-sdk';
import { getDiagnosticHint, redactSecrets } from './security.js';
import type { DevtoolsStore } from './store.js';

const WATCHED_EVENTS: ProviderEvents[] = [
  ProviderEvents.Ready,
  ProviderEvents.ConfigurationChanged,
  ProviderEvents.Reconciling,
  ProviderEvents.Stale,
  ProviderEvents.Error,
  ProviderEvents.ContextChanged,
];

let eventCounter = 0;

export function attachProviderEventListeners(
  store: DevtoolsStore,
  domain?: string,
  onCacheMayHaveChanged?: () => void,
): () => void {
  const unsubscribers: Array<() => void> = [];

  for (const eventType of WATCHED_EVENTS) {
    const handler: EventHandler<typeof eventType> = (
      details?: EventDetails<typeof eventType>,
    ) => {
      if (domain && details?.domain && details.domain !== domain) {
        return;
      }

      if (eventType === ProviderEvents.Ready) {
        store.setProviderStatus('synced');
        onCacheMayHaveChanged?.();
      } else if (eventType === ProviderEvents.ConfigurationChanged) {
        store.setProviderStatus('synced');
        onCacheMayHaveChanged?.();
      } else if (eventType === ProviderEvents.Reconciling) {
        store.setProviderStatus('reconciling');
      } else if (eventType === ProviderEvents.Stale) {
        store.setProviderStatus('stale');
      } else if (eventType === ProviderEvents.Error) {
        store.setProviderStatus('error');
      } else if (eventType === ProviderEvents.ContextChanged) {
        store.setContext(OpenFeature.getContext(domain), true);
        onCacheMayHaveChanged?.();
      }

      const safeMessage = details?.message
        ? redactSecrets(details.message)
        : undefined;
      const errorCode =
        details && 'errorCode' in details && typeof details.errorCode === 'string'
          ? details.errorCode
          : undefined;
      const flagsChanged =
        details && 'flagsChanged' in details && Array.isArray(details.flagsChanged)
          ? details.flagsChanged
          : undefined;

      eventCounter += 1;
      store.appendTimeline({
        id: `evt-${Date.now()}-${eventCounter}`,
        type: eventType,
        timestamp: Date.now(),
        message: safeMessage,
        flagsChanged,
        errorCode,
        diagnosticHint:
          eventType === ProviderEvents.Error
            ? getDiagnosticHint(safeMessage, errorCode)
            : undefined,
      });
    };

    OpenFeature.addHandler(eventType, handler);
    unsubscribers.push(() => {
      OpenFeature.removeHandler(eventType, handler);
    });
  }

  return () => {
    for (const unsub of unsubscribers) {
      unsub();
    }
  };
}
