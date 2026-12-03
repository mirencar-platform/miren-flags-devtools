# Miren Flags DevTools

Browser and backend developer tooling for inspecting, debugging, and overriding Miren Flags (OFREP 0.4.0) evaluations through official OpenFeature SDK extension points.

## Language

### Flag States & Evaluation

**Active Flag**:
A feature flag that has been evaluated at least once by the host application during the current session (observed via the OpenFeature Hook).
_Avoid_: Mounted flag, Live flag

**Unused Flag**:
A feature flag present in the local OFREP cache snapshot from the server that has not been evaluated during the current session.
_Avoid_: Dead flag, Stale flag, Uncalled flag

**Issue Flag**:
An Active Flag whose latest evaluation returned an error code (such as `FLAG_NOT_FOUND` or `TYPE_MISMATCH`) or `reason: "ERROR"`.
_Avoid_: Broken flag, Failed flag

**Local Override**:
A developer-defined temporary value for a flag that intercepts provider resolution in the browser without modifying server state, persisted locally until explicitly reset.
_Avoid_: Mock flag, Hardcoded flag

### Integration & Security

**Zero-Config Mode**:
Drop-in DevTools integration that attaches only via global OpenFeature Hooks, Event Handlers, and OFREP cache reading, without wrapping the provider.
_Avoid_: Passive mode, Read-only mode

**Full Mode**:
DevTools integration where the host application wraps its OpenFeature provider with `withMirenDevtools(provider)` to enable Local Overrides, Stale/Error simulation, and Force Refetch.
_Avoid_: Active mode, Wrapped mode

**Client Key**:
The credential used by Web/OFREP clients to authenticate against the Miren Flags evaluation endpoint; must never be logged or exported unredacted.
_Avoid_: SDK Key, API Secret

### Context & Cache

**Standard Context**:
The canonical Miren Flags evaluation attributes (`targetingKey`, `platform`, `appVersion`, `osVersion`, `deviceId`, `locale`) sent alongside arbitrary custom attributes.
_Avoid_: User context, Targeting payload

**Context Preset**:
A named, locally saved Evaluation Context persona that developers can switch to with one click during testing.
_Avoid_: Profile, Fixture

**OFREP Cache Snapshot**:
A persisted evaluation payload stored by `@openfeature/ofrep-web-provider` in `localStorage` (`ofrep-web-provider:v*:*`), containing server flags, `etag`, and `writtenAt`.
_Avoid_: Local cache, Flag store
