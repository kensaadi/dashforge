# Changelog — @dashforge/ui-core

All notable changes to `@dashforge/ui-core` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html)
with `-alpha` / `-beta` / `-rc` pre-release tags.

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

`@dashforge/ui-core` and `@dashforge/rbac` shipped 2.0.0 with a declaration
entry point that re-exported from paths the tarball did not contain. A
consumer installing either one got `TS2307: Cannot find module './src/types'`
on every symbol, or, with `skipLibCheck: true`, a clean compile in which the
whole package had silently degraded to `any`.

Nothing changes at runtime. `.d.ts` files never reach a bundle, which is why
the defect was invisible to every test suite.

### Fixed

- **The published declarations are back.** The `typecheck` target ran
  `tsc --build … && rm -rf dist/src` on both packages, copied from
  `@dashforge/forms` where it is correct. On `forms`, `tsc` writes the flat
  tree into `dist/` and `dist/src` really is a redundant copy from
  `@nx/rollup`. On these two, `outDir` points outside the package, to
  `dist/out-tsc/`, so `tsc` writes nothing into `dist/` and `dist/src` is not
  a copy, it is the entire payload. The `rm -rf` deleted it and left an index
  pointing at nothing.

  The shipped declarations are byte-identical to what `tsc` emits from the
  package's own `tsconfig.lib.json`: 29 files for `ui-core`, 20 for `rbac`,
  compared one by one, zero differences.

- **A type-test declaration no longer rides along in the tarball.** The
  `exclude` patterns matched `*.test.ts` with a dot, and these files spell it
  with a hyphen: `path.type-test.ts`, `autocomplete.props.type-test.ts`. The
  `__tests__` directory is excluded as a directory now, alongside the hyphen
  spelling.

- **The exported `VERSION` constant told the truth again.** It had drifted
  from `package.json` and stayed there, because `prepare-release.mjs` only
  rewrote it when it already matched, which made the first drift permanent.
  `ui-core` and `forms` were publishing `'0.2.3-beta'`, `calendar-core` and
  `tw-theme` and `tw-tokens` `'0.2.0-beta'`, and `tw` `'1.5.2'`, all on 2.0.0.
  The script rewrites it unconditionally now and says so when it had drifted.

### Internal

- **CI reads the tarball now.** 2.0.0 was green on lint, typecheck, test and
  build across every project and still shipped two unusable packages, because
  inside the monorepo everything compiles against project references that read
  from `dist/out-tsc/`, where the declarations always exist. Only an installing
  consumer saw it. `scripts/verify-tarballs.mjs` packs all eleven packages and,
  for each, resolves every specifier the declaration entry re-exports and
  compiles a throwaway consumer against the `.tgz`.

  That consumer runs with `skipLibCheck: false` deliberately. On the default
  `true`, TypeScript skips declaration files entirely and the broken 2.0.0
  compiles clean, so a probe on default settings would have certified the very
  defect it exists to catch.

## [2.0.0] — 2026-09-28

**Every `@dashforge/*` package moves to `2.0.0` together.** Internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack
time to the EXACT sibling version, so a mixed 1.x / 2.0.0 install will not
resolve. Upgrade them in the same step.

### Fixed

- **`useEngineVisibility` subscribed conditionally, so a `visibleWhen`
  that appeared or disappeared white-screened the app** (BUG 33). The
  `useSnapshot` call sat inside `if (engine)` below an early return, which
  made the hook count follow a prop. React's rules do not allow that, and
  the crash arrived at the moment the predicate changed shape rather than
  at mount, which is why it read as random. It now subscribes
  unconditionally, watching a frozen empty proxy when there is nothing to
  watch, so the hook is free when the prop is absent.

- **`useEngineValues` called one hook per array entry** (BUG 34), so the
  count followed `nodeIds.length`. It now takes a single snapshot and maps
  over it.

### Changed

- `DependencyTracker`'s guarded map lookup no longer carries a non-null
  assertion, and does one lookup instead of three.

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

## [1.2.0] — 2026-09-22

### Added

- **`DashFormBridge.shouldUnregister: boolean`** — new required field
  on the bridge contract. Field components read it in their unmount
  cleanup to decide whether to call `bridge.unregister(name)`. When
  `false` (Dashforge default, matching RHF v7 default), the field's
  value survives the unmount so `<Stepper>` and tab-swap patterns can
  read earlier answers back on later steps. When `true`, cleanup runs
  and the value is scrubbed. Populated by
  `@dashforge/forms@≥1.2.0`'s `DashFormProvider` from
  `DashFormConfig.shouldUnregister`. Consumed by 14 tw + 12 ui field
  components' unmount cleanup. See `libs/dashforge/README-BUG.md § BUG
  22` for the cross-package design.

## [1.1.0] — 2026-09-15

Minor release: two additive public surfaces land together.

- **New hook** `useWarnIfControlledInFormMode` (BUG 2 runtime rete) —
  fires a dev-mode `console.warn` when a bridge-integrated field
  component is passed controlled / uncontrolled value props inside
  a `<DashFormProvider>`. Dedup'd per `(componentName, name, propKey)`,
  gated by `process.env.NODE_ENV !== 'production'` so it dead-codes in
  shipped builds. Consumed by `@dashforge/tw@1.6.0`'s Autocomplete /
  Select / RadioGroup / DatePicker as of this release. See
  `libs/dashforge/README-BUG.md § BUG 2`.
- **New interface** `ArrayNode` (V3 array API foundation) — models an
  ordered collection whose identity (stable ids) is owned by the
  engine; item values live outside the engine. Prerequisite for
  `useDashFieldArray`'s engine-owned identity rewrite in
  `@dashforge/forms@1.1.0`.

Both changes are additive; no existing API changed.


### Added

- **`useWarnIfControlledInFormMode(componentName, name, controlledProps)`** —
  new React hook (`src/react/useWarnIfControlledInFormMode.ts`, exported
  from the package top-level). Fires a `console.warn` in dev mode when
  a bridge-integrated field component is mounted under a
  `<DashFormProvider>` AND the consumer has passed any of the
  controlled / uncontrolled value props (`value` / `defaultValue` /
  `onValueChange` / `onChange` — whichever the component exposes).
  Reads the same `DashFormContext` the component reads (single source
  of truth) and dedups on `(componentName, name, propKey)` so a
  component that re-renders many times only warns once per prop, ever.
  Guarded by `process.env.NODE_ENV !== 'production'` so bundlers dead-
  code the effect body in shipped consumer builds — zero runtime cost
  in production.

  This is the runtime rete for README-BUG § BUG 2 — closes the case
  the type-side discriminant (splitting props on `rules` presence)
  cannot see, because TypeScript has no visibility into React context.
  Applied to Autocomplete / Select / RadioGroup / DatePicker in the
  first pass (see `@dashforge/tw`'s CHANGELOG); the remaining 10
  bridge components follow in a consistency pass.



- **`ArrayNode` interface** (`src/types/node.types.ts`) — models an
  ordered collection whose identity (stable ids) is owned by the
  engine. Item values live outside the engine; the array node only
  tracks the ordered id sequence.
- **`isArrayNode` type guard** (`src/types/node.types.ts`).
- **`EngineState.arrayNodes`** — new storage map, deliberately kept
  SEPARATE from `EngineState.nodes` so existing consumers that
  iterate `nodes` (`useEngineNode`, `useEngineVisibility`, etc.)
  continue to see only scalar nodes and don't need to discriminate.
- **Engine array API** — `registerArrayNode(id, initialCount?)`,
  `unregisterArrayNode(id)`, `getArrayNode(id)`, `getAllArrayNodes()`,
  `appendArrayItem(id)`, `insertArrayItem(id, atIndex)`,
  `removeArrayItem(id, atIndex)`, `moveArrayItem(id, from, to)`,
  `replaceArrayItems(id, count)`. Item ids follow the opaque format
  `_arr_<n>`, generated by a monotonic per-engine counter that does
  not reset across `engine.reset()` (prevents collision with lingering
  references to old ids).
- Public re-exports of `ArrayNode` type and `isArrayNode` guard.

### Fixed

- `engine.reset()` now also clears `arrayNodes` (was inadvertently
  additive: pre-existing method reset scalar nodes and rules only —
  the new field is now covered).

### Notes

- Additive change only. No existing type or method signature was
  modified. Downstream packages compile and test unchanged.
- Primary consumer of the new API: `@dashforge/forms`
  `useDashFieldArray` — see that package's CHANGELOG for the
  multi-step-wizard fault-line context.

## [1.0.0] — 2026-05-23

**Stable release.** First semver-stable version. The public API is now
governed by strict semver — any future breaking change requires a major
bump. Functionally identical to the previous beta tarball.

- Version: `1.0.0`
- Cross-package `@dashforge/*` peer-dependency ranges updated to `^1.0.0`.
- See the [top-level CHANGELOG](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#100---2026-05-23) for the coordinated release context.
- See [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md) for the upgrade guide from any `0.x-beta` to `1.0.0` (no code changes required).

## [0.2.3-beta] — 2026-05-16

Workspace patch — shipped alongside `@dashforge/tw 0.1.0-beta`.

### Added

- **`scripts/flat-dts.cjs`** + Rollup `writeBundle` plugin — same
  post-build `.d.ts` flattener added across the three "wrapped"
  bridge packages (`forms`, `ui-core`, `rbac`). Fixes a TS bundler
  resolution bug where `export *` in the dist wrapper silently drops
  re-exports under `references`. The `@dashforge/tw` typecheck
  depends on this for `DashFormBridge`, `FieldRegistration`, and
  related context types to be visible downstream.

### Quality

- Workspace lint + typecheck + test + build all green across the
  seven `fixed`-relationship packages.

## [0.2.2-beta] — 2026-05-15

- Version bump for lockstep peer alignment with the workspace `0.2.2-beta`
  maintenance release. This package has no source change.
- See the
  [top-level 0.2.2-beta notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#022-beta--2026-05-15)
  for cross-package context (`@dashforge/theme-mui` `MuiAlert` v9 fix +
  F1 scaffolding of the `@dashforge/tw-*` Tailwind ecosystem as private,
  unpublished packages — the bridge interface in this package is the
  same shared contract the new `@dashforge/tw` consumes).

## [0.2.1-beta] — 2026-05-14

- Version bump for lockstep peer alignment with the workspace `0.2.1-beta`
  bug-fix release (`@dashforge/forms` `DashForm` `resolver` passthrough fix).
  This package has no source change. See the
  [top-level 0.2.1-beta notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#021-beta--2026-05-14).

## [0.2.0-beta] — 2026-05-14

### Removed (breaking)

- **`DashFormBridge.errorVersion` / `touchedVersion` / `dirtyVersion` /
  `valuesVersion`**. These four `@deprecated` (since `0.1.6-alpha`)
  "version string" fields are gone from the bridge interface.
  Consumers should subscribe via `subscribeField(name, listener)` and
  read the per-field getters (`getValue` / `getError` / `isTouched` /
  `isDirty`) instead. See
  [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md#019-alpha--020-beta)
  for the upgrade pattern.

### Changed (contract tightening)

- **`DashFormBridge` required-core surface**: `register`, `unregister`,
  `getValue`, `setValue`, `getError`, `isTouched`, `isDirty`,
  `submitCount`, `subscribeField` are no longer optional (`?:`) on the
  type. Implementations must provide them when the bridge is non-null;
  the standalone (no-provider) mode is preserved by `bridge === null`
  from `useContext(DashFormContext)`.
- **`DashFormBridge` optional runtime tier stays optional**:
  `getFieldRuntime`, `setFieldRuntime`, `subscribeFieldRuntime`, and
  `debug` remain `?:`. They are feature-gated by the implementation.

### Added — `@internal` markers

The following symbols remain exported from `src/index.ts` for
backwards compatibility but are now flagged `@internal` in JSDoc.
Tooling that respects the marker (TypeDoc, `api-extractor`) will hide
them; consumers should treat them as unstable.

- **Core**: `DependencyTracker`, `RuleEvaluator`, `DependencyGraph`,
  `DependencyTrackerConfig`, `RuleEvaluatorConfig`, `EvaluationStats`.
- **Store**: `createStore`, `resetStore`, `getEvaluationDepth`,
  `incrementEvaluationDepth`, `decrementEvaluationDepth`,
  `resetEvaluationDepth`, plus the `Store`, `StoreConfig`,
  `StoreMetadata` types.
- **Integrations**: `createMockRHFResult` (test-only helper).

### Documentation

- README enhanced with a "Documentation" section linking the package
  CHANGELOG, the top-level CHANGELOG, `MIGRATION.md`, and the roadmap.

### Backwards compatibility

- See the
  [top-level 0.2.0-beta notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#020-beta--2026-05-14)
  and [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md#019-alpha--020-beta).
- For application code using `@dashforge/ui` components in a
  `DashFormProvider`, nothing breaks. The only consumers that need
  action are custom bridge implementations.

## [0.1.9-alpha] — 2026-05-13

- Version bump only. No source change to the bridge or engine.
- See the
  [top-level 0.1.9-alpha notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#019-alpha--2026-05-13)
  for the cross-package release context. The `bridge.unregister?(name)`
  API introduced in `0.1.6-alpha` now has dedicated unit-test coverage
  in `@dashforge/forms` (5 new cases covering API exposure, mount,
  direct unregister, real-unmount-via-microtask, and the mount → unmount
  → remount cycle) — no `DashFormBridge` shape change.

## [0.1.8-alpha] — 2026-05-13

- Packaging: the published tarball now includes `CHANGELOG.md`.
- Version bump for peer alignment with the rest of the workspace.

## [0.1.7-alpha] — 2026-05-11

- Version bump for peer alignment with the workspace's MUI v9 migration.
  No `DashFormBridge` interface or `Engine` changes.

## [0.1.6-alpha] — 2026-05-10

### Added

- **`DashFormBridge.subscribeField?(name, listener)`** — per-field subscription
  primitive. Used by `useDashFieldMeta` (in `@dashforge/forms`) so UI components
  only re-render when their own field's state changes.
- **`DashFormBridge.unregister?(name)`** — releases engine + RHF state for a
  field on unmount. Both methods are optional for backwards compatibility.

## [0.1.5-alpha] and earlier

See git history at <https://github.com/kensaadi/dashforge/commits/main/libs/dashforge/ui-core>.
