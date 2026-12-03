# Phase 2 Roadmap

This document outlines the planned Phase 2 extensions for `miren-flags-devtools` beyond MVP v1.

## 1. `@mirencar/flags-nestjs-devtools` (`packages/nestjs`)

Server-side developer tooling built on `@openfeature/server-sdk` and `@openfeature/ofrep-provider`:

- **Development Warning Hook**: OpenFeature Server `Hook` that logs structured warnings in `NODE_ENV !== 'production'` whenever a flag evaluates with `FLAG_NOT_FOUND` or `TYPE_MISMATCH` (redacting any `Client Key` / auth headers).
- **Debug Endpoint (`/_dev/flags`)**: Optional NestJS module exposing a dev-only inspection endpoint returning active evaluation snapshots, provider health, and redacted OFREP configuration.
- **Testing Helpers**: Thin wrapper around `InMemoryProvider` for deterministic NestJS unit/e2e tests without hitting the Miren Flags VPS.

## 2. Android Compose Debug Sheet (`debugImplementation`)

Architecture pattern for Mirencar Android apps using the official OpenFeature Kotlin SDK:

- Ship the debug sheet strictly via `debugImplementation` so release APKs contain 0 KB of DevTools code.
- Attach an OpenFeature `Hook` + `Provider` decorator mirroring ADR-0001 to record `Active Flag` evaluations and support persisted `Local Override` values in `SharedPreferences` / DataStore.
- Expose a Jetpack Compose ModalBottomSheet accessible from the in-app debug menu or shake gesture, showing `Flags`, `Standard Context` (`targetingKey`, `platform: "android"`, `appVersion`, `osVersion`, `deviceId`, `locale`), and `ProviderEvents`.
