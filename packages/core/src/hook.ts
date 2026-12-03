import type {
  EvaluationDetails,
  FlagValue,
  Hook,
  HookContext,
} from '@openfeature/web-sdk';
import type { DevtoolsStore } from './store.js';

export function createEvaluationHook(
  store: DevtoolsStore,
  targetDomain?: string,
): Hook {
  const matchesDomain = (hookContext: HookContext): boolean => {
    if (!targetDomain) {
      return !hookContext.clientMetadata.domain;
    }
    return hookContext.clientMetadata.domain === targetDomain;
  };

  return {
    after(
      hookContext: Readonly<HookContext>,
      evaluationDetails: Readonly<EvaluationDetails<FlagValue>>,
    ) {
      if (!matchesDomain(hookContext)) return;

      const overridden = Boolean(
        evaluationDetails.flagMetadata?.['mirenDevtoolsOverride'],
      );

      store.recordEvaluation({
        flagKey: hookContext.flagKey,
        valueType: hookContext.flagValueType,
        value: evaluationDetails.value,
        defaultValue: hookContext.defaultValue,
        variant: evaluationDetails.variant,
        reason: evaluationDetails.reason,
        errorCode: evaluationDetails.errorCode,
        errorMessage: evaluationDetails.errorMessage,
        overridden,
      });
    },

    error(hookContext: Readonly<HookContext>, err: unknown) {
      if (!matchesDomain(hookContext)) return;

      const message = err instanceof Error ? err.message : String(err);
      const code =
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        typeof (err as { code?: unknown }).code === 'string'
          ? (err as { code: string }).code
          : 'GENERAL';

      store.recordEvaluation({
        flagKey: hookContext.flagKey,
        valueType: hookContext.flagValueType,
        value: hookContext.defaultValue,
        defaultValue: hookContext.defaultValue,
        reason: 'ERROR',
        errorCode: code,
        errorMessage: message,
      });
    },
  };
}
