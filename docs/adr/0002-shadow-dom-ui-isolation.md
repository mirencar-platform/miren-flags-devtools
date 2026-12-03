# Isolate DevTools UI Inside a Shadow DOM Root

status: accepted

`<MirenFlagsDevtools />` renders its Floating Toggle Button and Resizable Bottom Drawer inside a closed-style-boundary Shadow DOM (`attachShadow({ mode: 'open' })`) with self-contained CSS injected directly into the shadow root, instead of relying on Tailwind or host-level CSS imports.

## Considered Options

- **Tailwind CSS / shared stylesheet**: Fast to author, but host WebApps may use different Tailwind versions, CSS resets, or aggressive global rules that break DevTools layout or vice versa.
- **Inline styles only**: Avoids cascade collisions, but makes pseudo-classes (`:hover`, `:focus-visible`), scrollbars, and responsive drawer styling cumbersome.
- **Shadow DOM with injected scoped CSS**: 100% CSS isolation in both directions and zero stylesheet import required by the host WebApp.

## Consequences

- Host WebApps only import `<MirenFlagsDevtools />` — no separate CSS file import is needed.
- Keyboard shortcuts (`Cmd/Ctrl + Shift + F`) and drag-resize listeners attach to `window` so they work reliably regardless of focus inside or outside the shadow root.
