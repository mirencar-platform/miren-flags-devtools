# Use OpenFeature Hooks + Optional Provider Decorator instead of a Custom SDK

status: accepted

We integrate Miren Flags DevTools exclusively through official `@openfeature/web-sdk` extension points (`OpenFeature.addHooks`, `OpenFeature.addHandler`, `OpenFeature.getContext`, `OpenFeature.setContext`) plus an optional `withMirenDevtools(provider)` decorator around `OFREPWebProvider`, rather than forking or replacing the OpenFeature SDK.

## Considered Options

- **Custom Miren SDK / OFREP Provider fork**: Full control over network, cache, and overrides, but creates maintenance burden and breaks OpenFeature vendor-neutrality across WebApps.
- **Hook-only (Zero-Config only)**: Zero changes to provider setup, but OpenFeature Hooks cannot cleanly override typed return values across all resolutions, simulate provider `Stale`/`Error` states, or trigger `ProviderEvents.ConfigurationChanged` on the provider emitter.
- **Two-tier integration (Hook-only Zero-Config + Optional Provider Decorator)**: Keeps 100% official OpenFeature SDKs, lets any app get instant visibility with just `<MirenFlagsDevtools />`, and unlocks Local Overrides, fault simulation, and Force Refetch via a thin opt-in wrapper.

## Consequences

- Host apps stay on standard `@openfeature/web-sdk` and `@openfeature/ofrep-web-provider` with 0 KB production overhead when guarded by `import.meta.env.DEV`.
- Full Mode features (`Local Override`, `Simulate Stale/Error`, `Force Refetch`) gracefully degrade in Zero-Config Mode with clear UI hints explaining how to enable `withMirenDevtools(provider)`.
