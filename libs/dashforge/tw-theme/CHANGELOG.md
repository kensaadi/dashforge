# Changelog — @dashforge/tw-theme

All notable changes to `@dashforge/tw-theme` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> This package is part of the **`@dashforge/tw-*` Tailwind ecosystem**,
> built as a fully isolated stack sharing only the bridge layer
> (`@dashforge/forms` + `@dashforge/ui-core` + `@dashforge/rbac`) with
> the MUI side of Dashforge.

> For the cross-package release context, see the
> [top-level CHANGELOG](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md).

## [2.0.2] — 2026-12-26

Lockstep release. This package is unchanged; it moves because internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack time
to the EXACT sibling version. Leaving it on 2.0.1 would pin its siblings to a
version carrying the `@dashforge/forms` defect this release fixes.

See [`@dashforge/forms` 2.0.2](https://github.com/kensaadi/dashforge/blob/main/libs/dashforge/forms/CHANGELOG.md)
for what was actually wrong.

## [2.0.1] — 2026-09-29

Lockstep release. This package is unchanged; it moves because internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack time
to the EXACT sibling version. Leaving it on 2.0.0 would pin its siblings to a
version carrying the `@dashforge/ui-core` defect this release fixes.

See [`@dashforge/ui-core` 2.0.1](https://github.com/kensaadi/dashforge/blob/main/libs/dashforge/ui-core/CHANGELOG.md)
for what was actually wrong.

### Fixed

- **The exported `VERSION` constant told the truth again.** It had drifted
  from `package.json` and stayed there, because `prepare-release.mjs` only
  rewrote it when it already matched, which made the first drift permanent.
  `ui-core` and `forms` were publishing `'0.2.3-beta'`, `calendar-core` and
  `tw-theme` and `tw-tokens` `'0.2.0-beta'`, and `tw` `'1.5.2'`, all on 2.0.0.
  The script rewrites it unconditionally now and says so when it had drifted.

## [2.0.0] — 2026-09-28

**Every `@dashforge/*` package moves to `2.0.0` together.** Internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack
time to the EXACT sibling version, so a mixed 1.x / 2.0.0 install will not
resolve. Upgrade them in the same step.

### Fixed

- **`inverse` emitted CSS variables but generated no Tailwind class.**
  `buildColorRefs` listed seven colour roles by hand while
  `twThemeCssVars` iterated the token tree, so the eighth role produced
  `--df-tw-color-inverse-*` on `<html>` and no `bg-inverse-*` /
  `text-inverse-*` utility to read them. It iterates now. Caught only by a
  key-parity test between the two functions.

### Fixed (build)

- **A clean checkout could not be built.** `tsBuildInfoFile` sat outside
  `dist`, so deleting `dist` left a valid incremental cache describing
  declarations that no longer existed: `tsc --build` emitted nothing and
  dependents failed with `TS6305`. A package published from that state
  would have shipped without its types.

- **Declaration output is deterministic.** Two build steps were writing
  the same declarations in two layouts and whichever ran last decided what
  shipped. `typecheck` now runs after `build`, emits them, and drops the
  redundant copy `@nx/rollup` leaves under `dist/src`.

## [1.2.0] — 2026-07-24

### Added

- **Option C Foundation** — hooks and types powering the `theme.components.<Name>` API surface consumed by `@dashforge/tw` components:
  - `useComponentDefaults(name)` — reactive hook returning `TWComponentDefaults[K] | undefined`. Subscribes to the Valtio theme store so `patchTheme()` / `setTheme()` calls that touch `components.<Name>` re-render the caller.
  - `useSlotProps(name, slot)` + `mergeSlotProps` — utilities for compound components to consume theme-level slot defaults with correct precedence (TV defaults → theme → instance).
  - `TWComponentDefaults` interface — module-augmented per component via `declare module '@dashforge/tw-tokens'`. Each `@dashforge/tw` component extends this interface with its own `defaults?` / `slotProps?` shape.

### Fixed

- **[#110](https://github.com/kensaadi/dashforge/issues/110)** — `@dashforge/tw-theme` mode sync discoverability. `<DashforgeTailwindProvider mode>` now accepts a controlled prop; external writes to `data-dash-tw-theme` outside the provider emit a dev-warn instead of being silently ignored.

### Coupled release

Publishes alongside [`@dashforge/tw-tokens@1.2.0`](https://github.com/kensaadi/dashforge/releases/tag/@dashforge/tw-tokens@1.2.0) and [`@dashforge/tw@1.2.0`](https://github.com/kensaadi/dashforge/releases/tag/@dashforge/tw@1.2.0). Consumers should bump all three together — the `@dashforge/tw@1.2.0` peer range enforces this.

Full technical CHANGELOG for the coupled release: [`libs/dashforge/tw/CHANGELOG.md`](../tw/CHANGELOG.md#120--2026-07-24).

## [1.0.0] — 2026-05-23

**Stable release.** First semver-stable version. The public API is now
governed by strict semver — any future breaking change requires a major
bump. Functionally identical to the previous beta tarball.

- Version: `1.0.0`
- Cross-package `@dashforge/*` peer-dependency ranges updated to `^1.0.0`.
- See the [top-level CHANGELOG](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#100---2026-05-23) for the coordinated release context.
- See [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md) for the upgrade guide from any `0.x-beta` to `1.0.0` (no code changes required).

## [0.2.0-beta] — 2026-05-20

**Sprint 6 — theme core hardening.** Wires the new shadow token
axis into the Tailwind preset + the runtime CSS-var injection, fixes
packaging hygiene, and declares the `tailwindcss` peer requirement.
Released together with `@dashforge/tw-tokens 0.2.0-beta` and
`@dashforge/tw 0.9.0-beta`.

### Added

- **`boxShadow` in `dashforgePreset()`** — the preset's
  `theme.extend` now emits `boxShadow` token refs
  (`var(--df-tw-shadow-<tier>)`), so `shadow-sm` / `shadow-md` / …
  resolve to theme CSS vars. Merges with Tailwind's built-in scale.
- **`twThemeCssVars()`** now emits `--df-tw-shadow-*` variables from
  `theme.shadow` (the `@dashforge/tw-tokens` `TWShadowTokens` axis).
- **`tailwindcss` peer dependency** (`>=3.4.1`) — the preset emits
  `darkMode: ['selector', …]`, a strategy that landed in Tailwind
  3.4.1. The catalog's `dark:` brand-shift variants depend on it;
  the explicit peer makes the requirement fail loudly at install
  time instead of silently breaking dark mode at runtime.
- **Base-layer surface anchor** — `dashforgePreset()` now ships a
  `plugins` entry (a bare `({ addBase }) => …` function — no
  `tailwindcss/plugin` import) that anchors the document `body` to
  the auto-inverting neutral surface:
  `color: rgb(var(--df-tw-color-neutral-900))` +
  `background-color: rgb(var(--df-tw-color-neutral-50))`. Without
  it, bare text (`<Typography color="inherit">`) inherits the
  consuming app's arbitrary root colour — which usually tracks the
  OS `prefers-color-scheme`, NOT the Dashforge `data-dash-tw-theme`
  mode — and the two diverge in dark mode. The anchor makes default
  text follow the Dashforge mode in lockstep with every component.
  `DashforgePresetResult` gained a `plugins` field (additive).

### Changed

- `DashforgePresetResult.theme.extend` gained a `boxShadow` field.
  Strictly additive — existing consumers spreading the preset are
  unaffected.

### Fixed

- **Packaging hygiene** — `vitest` + `@vitejs/plugin-react` moved
  from `dependencies` to `devDependencies`. Consumers no longer pull
  the test runner into their `node_modules`.

### Docs

- New `THEME-CORE-AUDIT.md` — the Sprint 6 P1 audit of the theme
  core: what was fixed, what's deferred (dark-mode brand-tone design
  pass), and the by-design decisions (no `fontFamily` axis).

## [0.1.0-beta] — 2026-05-16

First public beta, aligned with `@dashforge/tw 0.1.0-beta`.

### Added

- **`DashforgeTailwindProvider`** stable entry point: mount once near
  the app root, exposes the reactive theme runtime via context.
- Production-tested with the F3 → F7 component surface (16 components
  in `@dashforge/tw`): every component reads CSS variables the
  provider injects, so light/dark toggle reflows instantly with no
  per-component re-mount.
- **`flat-dts.cjs`** post-build wrapper (mirrors the same workaround
  added to `@dashforge/forms` / `@dashforge/ui-core` / `@dashforge/rbac`)
  for the TS bundler `export *` regression under project references.

## [Unreleased]

### Added — F2 (reactive runtime, 2026-05-15)

- **Valtio-backed reactive theme store** local to the tw ecosystem.
  Isolated from `@dashforge/theme-core` (MUI side) — separate proxy,
  separate localStorage key (`dashforge:tw-theme:mode`), separate
  cross-tab event scope.
- **`useDashTWTheme()` reactive hook** returns `DeepReadonly<TWTheme>`.
  Type signature does NOT leak `Snapshot<T>` from `valtio` — consumer
  never needs to know Valtio is the runtime backbone.
- **Imperative actions**: `setTheme(theme)`, `setMode('light'|'dark')`,
  `toggleMode()`, `replaceTheme(theme)` (alias of setTheme),
  `patchTheme(deepPartial)` for runtime brand overrides without
  rebuilding Tailwind.
- **`<DashforgeTailwindProvider>` rewritten** to:
  - Subscribe to the store via `useDashTWTheme`
  - Inject the resolved CSS variables on `document.documentElement`
    (`--df-tw-color-*`, `--df-tw-spacing-*`, etc.) via
    `setProperty` on every theme mutation
  - Mirror `theme.meta.mode` to a `data-dash-tw-theme` attribute on
    `<html>` so Tailwind's
    `darkMode: ['selector', '[data-dash-tw-theme="dark"]']` resolves
  - Apply optional one-shot `initialTheme` / `initialMode` overrides
    on mount (StrictMode-safe via a ref guard)
- **`dashforgePreset()` rewritten** to emit **CSS variable references**
  with `<alpha-value>` support, not literal hex values. Pattern:
  `rgb(var(--df-tw-color-primary-500) / <alpha-value>)` → keeps
  modifier syntax (`bg-primary-500/50`) working while letting the
  runtime swap the theme without rebuilding Tailwind. Spacing, radius,
  and fontSize tokens point at the corresponding `var(--df-tw-…)`
  refs too.
- **`twThemeCssVars(theme)`** pure-function CSS-var map builder
  (exported for advanced consumers — e.g. theme-aware SSR helpers
  that need to inject vars by hand).
- **`hexToRgbTriplet(hex)`** pure helper that converts `'#3b82f6'` /
  `'3b82f6'` to the `'59 130 246'` triplet required by Tailwind's
  alpha-value format. Throws on shorthand or invalid hex (surface the
  defect at first paint, not deep inside Tailwind's class resolver).
- **`serverSideStyleTag(theme)` SSR helper** renders a complete
  inline `<style id="dashforge-tw-init">:root[data-dash-tw-theme="<mode>"]{…}</style>`
  block ready to drop into the document `<head>`. Prevents FOUC on
  first paint of SSR apps (Next.js, Remix, Astro).
- **Priority cascade for initial mode**: `localStorage` →
  `matchMedia('(prefers-color-scheme: dark)')` → `'light'`. Hardened
  against Safari private-mode storage exceptions and missing
  `matchMedia` (graceful degradation).
- **Cross-tab sync** via the `storage` window event. Mode changes in
  one tab propagate to all others without explicit wiring on the
  consumer side.

### Changed

- **Dependencies**: added `valtio ^2.3.0` as a regular `dependencies`
  entry (NOT a peer). Consumers never need to install or import
  Valtio — the type leak is also eliminated, see
  `useDashTWTheme.d.ts` final signature.
- **`@vitejs/plugin-react`** wired in `vite.config.ts` +
  `vitest.config.mts` so the Provider spec can mount React via
  `@testing-library/react`.
- **`DashforgeTailwindProviderProps`**: `theme` + `mode` (F1
  placeholder names) renamed to `initialTheme` + `initialMode` to
  reflect that they are one-shot overrides on mount, not reactive
  bindings. Reactive control lives in the store actions.

### Tests

- 65 new unit tests across 6 new spec files:
  - `store/tw-theme.store.spec.ts` — 14 tests (cascade, persistence,
    cross-tab, isolation from MUI key)
  - `store/tw-theme.actions.spec.ts` — 7 tests (deep merge, sibling
    preservation, null safety, replaceTheme equivalence)
  - `hooks/useDashTWTheme.spec.ts` — 4 tests (snapshot, re-render
    triggers, immutability)
  - `runtime/cssVars.spec.ts` — 16 tests (hex→RGB triplet, full
    color/spacing/radius/fontSize keyspace, light↔dark snapshot)
  - `runtime/serverSideStyleTag.spec.ts` — 7 tests (output shape,
    selector scope, light vs dark)
  - `provider/DashforgeTailwindProvider.spec.tsx` — 10 tests (mount,
    DOM injection, reactive swap, initialTheme/initialMode
    precedence, StrictMode safety)
- `adapter/dashforgePreset.spec.ts` extended from 2 → 9 tests to
  cover CSS-var refs, alpha-value format, key parity.

### Verified

- Smoke test in `~/projects/web/learn/dash` (`/test-tw` route):
  Vite bundle green, 0 console errors / warnings, full toggle &
  patch flow exercised in browser. `data-dash-tw-theme` flips, CSS
  vars re-inject, `neutral-50` correctly inverts on mode swap
  (`250 250 250` ↔ `10 10 10`), brand colors stay constant.
- Cross-package isolation confirmed at runtime: TW and MUI providers
  write to **separate** localStorage keys (`dashforge:tw-theme:mode`
  vs `dashforge:theme:mode`) and never collide.
- Full monorepo regression: 0 changes in the 7 published packages'
  test suites; `@dashforge/ui` MUI still at 484 + 1 skipped, byte-
  unchanged.

## [0.0.1] — 2026-05-15

### Added

- **Initial scaffolding (F1 of the *dashforge-tw* roadmap).**
  - `dashforgePreset()` — Tailwind preset factory that consumes
    `@dashforge/tw-tokens` and emits a partial `tailwindcss` config
    (extends `theme.colors`, `theme.spacing`, `theme.borderRadius`,
    `theme.fontSize`, `theme.fontFamily`, etc.).
  - `DashforgeTailwindProvider` — React shell component (placeholder
    wiring; full Valtio + CSS-vars injection lands in F2).
  - Rollup build (CJS + ESM + .d.ts). `types` path corrected from the
    Nx generator default (`./dist/index.esm.d.ts`) to `./dist/index.d.ts`
    to match the actual emitted declaration and align with the
    `ui-core` / `forms` / `theme-mui` convention.

- **`private: true`** in `package.json` — excluded from `nx.json`
  `release.projects` so the `0.0.x` scaffolding versioning is not swept
  by the published-set release cadence. Re-joins the fixed group at
  F2/F3 once the API stabilises.

- Smoke-tested in `~/projects/web/learn/dash` via `pnpm link` together
  with `@dashforge/tw-tokens` and `@dashforge/tw`. Browser build green.
