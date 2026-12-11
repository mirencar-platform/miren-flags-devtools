# @mirencar/flags-devtools-core

Framework-agnostic OpenFeature DevTools engine for Miren Flags (OFREP 0.4.0).

## Installation

```bash
pnpm add -D @mirencar/flags-devtools-core
```

## Quick Start

```ts
import { OpenFeature } from "@openfeature/web-sdk";
import {
  createMirenDevtoolsController,
  withMirenDevtools,
} from "@mirencar/flags-devtools-core";

const controller = createMirenDevtoolsController({
  ofrepUrl: "https://flags.example.com",
});
controller.attach();

// Optional: wrap your provider to enable Local Overrides, fault simulation, and Force Refetch
const provider = withMirenDevtools(baseProvider, {
  ofrepUrl: "https://flags.example.com",
});
await OpenFeature.setProviderAndWait(provider);
```

See the [repository README](https://github.com/mirencar-platform/miren-flags-devtools#readme) for full documentation.
