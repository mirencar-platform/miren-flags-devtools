# @mirencar/flags-devtools

Drop-in React DevTools UI (Shadow DOM) for Miren Flags on OpenFeature.

## Installation

```bash
pnpm add -D @mirencar/flags-devtools
```

## Quick Start

```tsx
import { OpenFeature } from "@openfeature/web-sdk";
import { OFREPWebProvider } from "@openfeature/ofrep-web-provider";
import {
  MirenFlagsDevtools,
  withMirenDevtools,
} from "@mirencar/flags-devtools";

const baseProvider = new OFREPWebProvider({
  baseUrl: "https://flags.example.com",
  headers: [["Authorization", `Bearer ${clientKey}`]],
});

const provider = import.meta.env.DEV
  ? withMirenDevtools(baseProvider, { ofrepUrl: "https://flags.example.com" })
  : baseProvider;

await OpenFeature.setProviderAndWait(provider);
```

Render `<MirenFlagsDevtools />` in your React root:

```tsx
{import.meta.env.DEV && (
  <MirenFlagsDevtools
    dashboardUrl="https://flags.example.com"
    ofrepUrl="https://flags.example.com"
  />
)}
```

See the [repository README](https://github.com/mirencar-platform/miren-flags-devtools#readme) for full documentation.
