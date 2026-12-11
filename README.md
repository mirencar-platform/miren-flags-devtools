# Miren Flags DevTools

Browser developer tooling for inspecting, debugging, and overriding **Miren Flags** (OFREP 0.4.0) evaluations through official **OpenFeature Web SDK** extension points.

## Packages

| Package | Description |
| --- | --- |
| [`@mirencar/flags-devtools`](packages/react) | Drop-in React DevTools UI isolated inside a Shadow DOM (`<MirenFlagsDevtools />`). |
| [`@mirencar/flags-devtools-core`](packages/core) | Framework-agnostic OpenFeature DevTools controller, hook, OFREP cache reader, and provider decorator. |

## Installation

Install `@mirencar/flags-devtools` as a `devDependency` in your React web app:

```bash
pnpm add -D @mirencar/flags-devtools
# or
npm install -D @mirencar/flags-devtools
```

Peer dependencies: `@openfeature/web-sdk` (`>=1.0.0`), `react` (`>=18.0.0`), `react-dom` (`>=18.0.0`).

## Usage

### Zero-Config Mode

Render `<MirenFlagsDevtools />` only in development so production builds stay at 0 KB:

```tsx
import { MirenFlagsDevtools } from "@mirencar/flags-devtools";

export function App() {
  return (
    <>
      <YourApp />
      {import.meta.env.DEV && (
        <MirenFlagsDevtools
          dashboardUrl="https://flags.example.com"
          ofrepUrl="https://flags.example.com"
          projectId="your-project-id"
          environmentId="your-env-id"
        />
      )}
    </>
  );
}
```

### Full Mode (Local Overrides, Fault Simulation, Force Refetch)

Wrap your `OFREPWebProvider` with `withMirenDevtools`:

```ts
import { OpenFeature } from "@openfeature/web-sdk";
import { OFREPWebProvider } from "@openfeature/ofrep-web-provider";
import { withMirenDevtools } from "@mirencar/flags-devtools";

const baseProvider = new OFREPWebProvider({
  baseUrl: "https://flags.example.com",
  headers: [["Authorization", `Bearer ${clientKey}`]],
});

const provider = import.meta.env.DEV
  ? withMirenDevtools(baseProvider, { ofrepUrl: "https://flags.example.com" })
  : baseProvider;

await OpenFeature.setProviderAndWait(provider);
```

Toggle the drawer anytime with `Cmd/Ctrl + Shift + F`.

## Development

```bash
pnpm install
pnpm build
pnpm typecheck
pnpm test
pnpm dev:playground
```

## Release Workflow

This repository uses [Changesets](https://github.com/changesets/changesets) to manage package versions and publish to npm:

1. Run `pnpm changeset` in your feature branch and commit the generated markdown file under `.changeset/`.
2. Merge your PR into `main`. The Release workflow opens/updates a **Version Packages** PR.
3. Merge the **Version Packages** PR to build, test, publish `@mirencar/flags-devtools-core` and `@mirencar/flags-devtools` to npm, and create GitHub Releases.

> Requires the `NPM_TOKEN` repository secret on GitHub with publish access to the `@mirencar` npm scope.

## License

[MIT](LICENSE)
