# Changelog

All notable changes to @dashforge/forms will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.2] — 2026-12-26

The published bundle no longer replaces the global `Promise` of a React
Native app. No API change.

### Fixed

- **core-js no longer ships in the bundle.** `.babelrc` asked for
  `useBuiltIns: "usage"`, so Babel compiled polyfills into the published
  file, and a library was patching its consumer's globals.

  In a browser the promise polyfill detects a working `Promise` and stands
  aside. Under Hermes the same detection throws, core-js reads that as "not
  usable", and it swaps `globalThis.Promise` for its own. It happened when
  this module was first evaluated, which with Metro's inline requires is the
  first screen that draws a form, not app start.

  Two symptoms were confirmed in consumer apps:

  - `.finally` failing with "undefined is not a function";
  - `RangeError: Maximum call stack size exceeded` when awaiting a promise
    created before the swap. On Android, leaving with Back and returning
    keeps the process alive and is enough to hit it.

  `dist/index.esm.js` goes from 205 KB to 72 KB.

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

### Removed

- **BREAKING. The generic parameter is gone from `ReactionDefinition`,
  `ReactionRunContext`, `ReactionRegistry` and `createReactionRegistry`.**

  It never did anything. `ReactionRunContext<TFieldValues>` ignored its
  parameter, `ReactionDefinition` "used" it only by handing it down to
  that, and the registry threaded it further. So
  `ReactionDefinition<{ item: string }>`, written that way in eleven call
  sites in this repo alone, checked nothing: `watch` is `string[]` and
  `getValue` takes a `string`, so a typo in a watched field name compiled
  and the reaction silently never fired.

  Removing it makes the types honest and aligns them with the sibling
  `ReactionWhenContext`, which never had a parameter. **Migration: delete
  the type argument.** `ReactionDefinition<MyForm>` becomes
  `ReactionDefinition`. Nothing else changes, because nothing was being
  checked.

  Typed field paths (`Path<TFieldValues>` / `PathValue`) are a real
  feature and are tracked separately. The silence on a mistyped `watch`
  entry is deliberate and tested, not a defect.

- `syncValueToRHF` is gone from `FormEngineAdapter`. It was a logging
  no-op marked "Phase 0", carried three TODOs and had zero callers
  anywhere in the monorepo.

### Added

- Characterization coverage for two `useDashFieldArray` instances mounted
  on the same `name`. It records the opposite of what was expected: the
  two agree on length, ids and order, because the hook stopped delegating
  to react-hook-form's `useFieldArray` in `1.2.0` and registers one array
  node per name on the engine. A public page had been describing the old
  limitation in the present tense for five weeks.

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

### Fixed

- **`<Stepper>` under `<DashForm>` no longer loses step values on
  unmount** (BUG 22, fixed with a two-part change). The first attempt
  (v1) only exposed `shouldUnregister` on `DashFormConfig` and passed
  it to `useForm`, assuming RHF's own default was what dropped values.
  It wasn't: `bridge.unregister(name)` in `DashFormProvider.tsx:434`
  explicitly calls `rhf.unregister(fieldName)`, and that chain runs
  from every bridge-integrated field component's unmount cleanup
  (14 tw + 12 ui) regardless of any config knob.
  Requires `@dashforge/ui-core@≥1.2.0` (new `shouldUnregister: boolean`
  field on `DashFormBridge`) and coordinated releases of `@dashforge/tw`
  and `@dashforge/ui` where the 26 field components learn to gate their
  cleanup on `bridge.shouldUnregister`.

### Added

- **`DashFormConfig.shouldUnregister?: boolean`** — new opt-in that
  passes through to React Hook Form's `useForm({ shouldUnregister })`
  AND is now surfaced on the `DashFormBridge` contract as
  `bridge.shouldUnregister` (populated in `DashFormProvider` on the
  memoised bridge object). Dashforge default is `false`; consumers who
  want an abandoned branch scrubbed can pass `shouldUnregister={true}`.
  Also forwarded through `<DashForm>` to `<DashFormProvider>`.
  See `libs/dashforge/README-BUG.md § BUG 22` for the full three-file
  design.
  Regression tests in
  `src/core/DashFormProvider.shouldUnregister.test.tsx` pin all three
  scenarios (default, explicit-false, explicit-true) against a
  Stepper-shaped mount/unmount cycle that mirrors what the 26 field
  components do on unmount.

## [1.0.0] — 2026-05-23

**Stable release.** First semver-stable version. The public API is now
governed by strict semver — any future breaking change requires a major
bump. Functionally identical to the previous beta tarball.

- Version: `1.0.0`
- Cross-package `@dashforge/*` peer-dependency ranges updated to `^1.0.0`.
- See the [top-level CHANGELOG](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#100---2026-05-23) for the coordinated release context.
- See [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md) for the upgrade guide from any `0.x-beta` to `1.0.0` (no code changes required).

## [1.1.0] — 2026-09-15

Minor release: one new hook, one build-config fix that unblocks CJS
consumers, one doc rewrite for non-DOM renderers.

### Added

- **`useDashFormState(options?)`** — new hook that subscribes the
  calling component to React Hook Form's form-level state
  (`isDirty`, `isValid`, `isSubmitting`, `isSubmitted`,
  `isValidating`, `submitCount`, `errors`, `dirtyFields`,
  `touchedFields`, `defaultValues`, `disabled`). Thin wrapper over
  RHF's `useFormState({ control })` that pulls `control` from the
  ambient `DashFormContext`; each caller gets its own proxy
  subscription so form-level flags actually re-render the consumer
  on change. Fixes README-BUG § BUG 4 — the previous escape hatch
  (`useDashFormContext().rhf.formState.isDirty`) returned the
  current value but never re-rendered downstream because RHF's
  proxy tracking is scoped to `<DashFormProvider>` (the useForm
  caller). Companion to `useDashFieldMeta` — same idea, at the form
  aggregate level instead of per-field.

  ```tsx
  const { isDirty, isSubmitting } = useDashFormState();
  <Button disabled={!isDirty} loading={isSubmitting}>Save</Button>
  ```

  Options mirror `useFormState` minus `control` (`{ name }` to scope
  to specific field(s), `{ exact: true }`, `{ disabled }`).

### Fixed

- **Externalised `valtio` from the published bundle** (BUG 11). The
  rollup config's `external: [...]` list was overriding
  nx-rollup's auto-external default and did not name `valtio`, so
  the built `dist/index.esm.js` inlined the entire library — 19
  references to valtio internals and 4 occurrences of `import.meta`
  (a syntax error for every CommonJS consumer). `'valtio'` is now
  in the external list and `"valtio": "2.3.0"` is declared as a
  direct `dependency` (matching `@dashforge/ui-core`'s exact pinned
  version so pnpm dedupes both to one physical install and one
  proxy identity). Post-fix audit of `dist/index.esm.js`:
  `proxyStateMap` → 0, `import.meta` → 0,
  `import { proxy, subscribe, snapshot } from 'valtio'` present as
  a top-level ESM import. See `README-BUG.md § BUG 11`.

### Docs

- **`<DashForm>` documented as DOM-only; `<DashFormProvider>` as
  the renderer-agnostic entry point** (BUG 10). `<DashForm>` renders
  a `<form>` host element, which is the correct behaviour on the
  web but throws immediately on React Native / Ink / any non-DOM
  reconciler that does not know the `form` component. Signposting
  added on both components' JSDoc plus the README components
  summary table now carries a `Renderer` column with an inline
  callout for non-DOM renderers. `<DashFormProvider>` was already
  renderer-agnostic in implementation; the fix is purely
  documentation so the RN failure signature no longer requires a
  ticket to explain. See `README-BUG.md § BUG 10`.

- **`bridge.setValue` now marks fields dirty + touched**
  (`DashFormProvider.tsx:452`). Previously called `rhf.setValue(name,
  value)` without options — default RHF behaviour is `shouldDirty:
  false`, so any programmatic write via the bridge silently left
  `formState.dirtyFields` empty and `isDirty` at `false`.
  `shouldTouch: true` also passes so `touchedFields` reflects the
  write. `shouldValidate` is deliberately NOT passed: validation
  timing is governed by the form's `mode` prop, and forcing it here
  would validate on-change in a form configured `onBlur`.

  Mostly matters for **programmatic** write paths — user input via
  tw controls already fired `registration.onChange`, and RHF's
  native path marked dirty through that. The bug bit consumers who
  called `useDashFormContext().rhf.setValue(...)` through the
  escape hatch, or `bridge.setValue(...)` directly, or the V3
  `useDashFieldArray` operations (which write to the array root via
  `rhf.setValue` — see below).

- **`useDashFieldArray` operations now mark the array root dirty
  and touched** (same `shouldDirty` / `shouldTouch` pattern as
  above, applied inside the hook's `setRhfArray` helper). Before,
  `append` / `remove` / `move` / `insert` / `replace` updated the
  values but left `formState.isDirty` at `false` — Save buttons
  gated on `isDirty` never enabled after a list mutation.

### Changed

- **`useDashFieldArray` rewritten to own its identity through the
  Dashforge Engine** instead of wrapping RHF's `useFieldArray`. Item
  ids are now generated by the engine (`_arr_<n>`) and stored on a
  new `ArrayNode` inside `EngineState.arrayNodes` (separate storage
  from scalar `nodes`, so consumers that iterate `nodes` see only
  scalars — no discrimination burden).
- Every instance of `useDashFieldArray('items')` in the same form
  now reads the SAME engine array node — multiple hook instances
  mounted at different times (wizard steps, tab panels, conditionally
  rendered regions) share the same ordered ids for the same items.
  Mount / unmount cycles no longer remount surviving items or lose
  their local input state. Fixes the fault-line documented at
  [`/fault-lines/usefieldarray-multi-step-wizards`](https://dashforge-ui.com/fault-lines/usefieldarray-multi-step-wizards).
- Subscription switched to `useSyncExternalStore` (mirroring
  `useDashFieldMeta` / `useFieldRuntime` in this package) instead
  of Valtio's `useSnapshot`. Compatible with sync `act()`-driven
  tests; no microtask-batching visible to consumers.

### Added

- **`ArrayNode` type** (`@dashforge/ui-core`) — models an ordered
  collection whose identity (stable ids) is owned by the engine.
  Item values live outside the engine (in RHF for form contexts).
- **Engine array API** (`@dashforge/ui-core`) — `registerArrayNode`,
  `unregisterArrayNode`, `getArrayNode`, `getAllArrayNodes`,
  `appendArrayItem`, `insertArrayItem`, `removeArrayItem`,
  `moveArrayItem`, `replaceArrayItems`. Ids format `_arr_<n>`,
  monotonic-unique across `engine.reset()`.
- **`isArrayNode` type guard** (`@dashforge/ui-core`).
- **`FormEngineAdapter.notifyValueChange(name)`** — fires the
  value-sync listener chain WITHOUT writing to an engine node.
  Called by `useDashFieldArray` after array-structural changes so
  reactions watching the array root re-evaluate. Also added to the
  public `IFormEngineAdapter` interface, along with
  `addOnValueSyncListener` (previously implemented on the class but
  missing from the interface — pure declaration fix, no behavior
  change).

### Tests

- +37 unit tests for the engine array-node API
  (`engineArrayNodes.test.ts`).
- +3 integration tests for `adapter.notifyValueChange`
  (`adapterNotifyValueChange.test.tsx`).
- +4 multi-mount consistency tests for `useDashFieldArray`
  (`useDashFieldArray.multiMount.test.tsx`) — the load-bearing
  evidence that the wizard fault-line is fixed. Each of these
  would fail against the pre-change implementation.
- Existing 26 tests in `useDashFieldArray.test.tsx` are unchanged
  and continue to pass (backward-compatible return signature).

### Migration

Consumer-visible API is unchanged: `useDashFieldArray<T>(name)`
still returns `{ fields, append, remove, move, insert, replace }`
with identical semantics. The only observable change is that
`field.id` values are now engine-generated (`_arr_<n>`) instead of
RHF cuid — irrelevant to consumers that use `field.id` only as a
React key (the intended use). Do not serialise or persist
`field.id` (never was intended) — the format is opaque and
session-local.

## [0.2.3-beta] — 2026-05-16

Workspace patch — surfaced together with the public beta of the
`@dashforge/tw-*` ecosystem (`@dashforge/tw 0.1.0-beta`).

### Added

- **`scripts/flat-dts.cjs`** + Rollup `writeBundle` plugin — post-build
  rewrites `dist/index.d.ts` from `export * from "./src/index"` to an
  explicit re-export of every symbol. Works around a TS bundler-resolution
  bug where `export *` in a dist wrapper drops a subset of re-exports
  (most visibly `useDashFieldMeta`) when downstream packages compile
  with `references` set. `@dashforge/tw`'s typecheck depends on this.

### Fixed

- **`DashForm.tsx`**: replaced the inline `onSubmit || (() => {})`
  noop with a named `noopSubmit` constant — clears
  `@typescript-eslint/no-empty-function` once the upgraded ESLint
  config takes effect, and makes the intent visible to readers.
- **`useDashFieldMeta.ts`**, **`useFieldRuntime.ts`**: extracted the
  inline `return () => {}` no-op unsubscribes into module-level
  `noopUnsubscribe` constants. **Bonus perf:** the subscribe callback
  now returns the same reference across renders, which keeps
  `useSyncExternalStore`'s identity check happy and avoids a small
  re-subscription churn in standalone (no-provider) mode.

### Quality

- ESLint workspace config now scopes `eslint-plugin-react-hooks` to
  `@dashforge/tw` (the only package that explicitly opted in) and
  relaxes 3 noisy-in-tests rules
  (`no-empty-function` / `no-non-null-assertion` / `no-explicit-any`)
  for `**/*.{test,spec}.*` + `**/__tests__/**`. Production code
  remains strictly checked.
- Workspace-wide `lint`, `typecheck`, `test`, `build` all green
  across the seven `fixed`-relationship packages.

## [0.2.2-beta] — 2026-05-15

- Version bump for lockstep peer alignment with the workspace `0.2.2-beta`
  maintenance release. This package has no source change.
- See the
  [top-level 0.2.2-beta notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#022-beta--2026-05-15)
  for cross-package context (`@dashforge/theme-mui` `MuiAlert` v9 fix +
  F1 scaffolding of the `@dashforge/tw-*` Tailwind ecosystem as private,
  unpublished packages — the new `@dashforge/tw` consumes the same
  `DashFormProvider` from this package).

## [0.2.1-beta] — 2026-05-14

### Fixed

- **`DashForm` dropped the `resolver` prop.** The `DashForm` convenience
  wrapper destructured `engine` / `defaultValues` / `debug` / `mode` /
  `reactions` and spread the rest onto the `<form>` element — but
  `resolver` was not in that list, so it landed on the raw `<form>` DOM
  node instead of reaching React Hook Form. `<DashForm resolver={...}>`
  (schema-based validation via Zod / Yup / etc.) silently validated
  nothing. The fix destructures `resolver` and forwards it to
  `DashFormProvider`. `DashFormProvider` itself was never affected.

- **`DashFormProvider` skipped `useForm()` during SSR.** The provider
  wrapped `useForm()` in an `isClient ? useForm() : { ...stub }` ternary
  to dodge a *"Cannot read properties of null (reading 'useRef')"* crash
  during server-side rendering. This violated the Rules of Hooks (a hook
  behind a condition) and — worse — the SSR stub exposed `control: {}`,
  which broke `useFieldArray` / `useDashFieldArray` under SSG with
  *"control._getFieldArray is not a function"*. `useForm()` is now called
  unconditionally (it is SSR-safe by design); `useDashFieldArray` works
  correctly under SSR / SSG. The original `useRef` crash is a
  dual-React-instance symptom — dedupe `react` / `react-dom` in the
  consumer's bundler instead.

### Added

- **`src/components/DashForm.test.tsx`** — 4 regression tests: no
  `resolver` attribute leaks onto `<form>`, submit invokes the resolver,
  resolver errors block `onSubmit`, children render inside the form.

### Test totals

- `@dashforge/forms`: **137 / 137** passing (+4 from the new `DashForm`
  regression suite).

### Upgrade notes

- If `<DashForm resolver={...}>` appeared to do nothing on `0.2.0-beta`,
  this release fixes it — upgrade with no code change.
- If you render Dashforge forms with SSR / SSG, `useForm()` now runs
  during the server pass as it should. Ensure your bundler dedupes
  `react` / `react-dom` to a single instance.

## [0.2.0-beta] — 2026-05-14

### Removed (breaking)

- `DashFormProvider` no longer emits the four deprecated bridge fields
  `errorVersion`, `touchedVersion`, `dirtyVersion`, `valuesVersion`. The
  corresponding interface members are also gone from `DashFormBridge` in
  `@dashforge/ui-core`. Consumers should subscribe via
  `subscribeField(name, listener)` + the per-field getters. See
  [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md#019-alpha--020-beta)
  for the upgrade pattern.

### Changed

- **`DashFormProvider`** cleaned up: the now-unused version-string
  derivation (`JSON.stringify(errors)` etc.) and the matching refs +
  bridge getters have been removed (~30 lines of dead code). The
  per-field `subscribeField` notification path (introduced in
  `0.1.6-alpha`) is the single source of truth for re-renders. The
  `useEffect` deps for the `diffAndNotify` notifier now depend on the
  RHF state objects directly (`errors` / `touchedFields` /
  `dirtyFields`) instead of the version strings — equivalent behavior,
  shorter chain.
- **`useDashFieldMeta`** call sites simplified to take advantage of the
  freeze: `bridge.getValue?.(name)` → `bridge.getValue(name)`, etc.
  Semantics unchanged.

### Added — `@internal` markers

The following symbols remain exported from `src/index.ts` for
backwards compatibility but are now flagged `@internal`:

- `FormEngineAdapter` and its two types `IFormEngineAdapter` /
  `FormEngineAdapterOptions`. Implementation detail used by
  `DashFormProvider`; not part of the stable public surface.
- `createRuntimeStore` and `DEFAULT_FIELD_RUNTIME` plus the
  `RuntimeStore` type. The store is created and owned by
  `DashFormProvider`; UI consumers use `useFieldRuntime`.
- `createReactionRegistry` and the `ReactionRegistry` type. Consumers
  author reactions via the `ReactionDefinition` type and pass them to
  `DashFormProvider`; the registry itself is internal orchestration.

### Test additions / refactor

- `DashFormProvider.unregister.test.tsx` continues to pass (covers the
  CR fix #3 unregister deferred-microtask cleanup).
- `useFieldRuntime.test.tsx` gains a small `createTestBridge(overrides)`
  helper that fills the now-required core methods with no-op stubs, so
  each test only has to declare the runtime-API methods it actually
  exercises.
- `reactionIntegration.test.tsx` continues to pass with the explicit
  `ReactionWhenContext` / `ReactionRunContext` annotations introduced
  in `0.1.9-alpha`.

### Test totals

- `@dashforge/forms`: **133 / 133** passing (unchanged from `0.1.9-alpha`).

### Backwards compatibility

For application code using `@dashforge/ui` components inside a
`DashFormProvider`, nothing breaks. The only consumers that need
migration work are custom bridge implementations and custom test
fixtures. See
[`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md#019-alpha--020-beta).

## [0.1.9-alpha] — 2026-05-13

### Added

- **5 new unit tests for `bridge.unregister`** (CR fix #3 verification).
  `src/core/DashFormProvider.unregister.test.tsx` covers the full
  lifecycle: bridge surface exposes `unregister(name)`, mount registers
  an engine node, direct `unregister(name)` removes both the engine
  node and the RHF value, real-unmount fires the deferred-microtask
  cleanup exactly once, and mount → unmount → remount of the same
  field name leaves no stale engine state. Locks in the cleanup pattern
  used by every UI form component (`TextField`, `Textarea`, `Checkbox`,
  `Switch`, `Select`, `Autocomplete`, `RadioGroup`, `NumberField`,
  `DateTimePicker`, `OTPField`) — the `mountedRef + queueMicrotask`
  guard introduced in `0.1.6-alpha`.

### Changed

- **JSDoc "decision tree" on `useDashFieldMeta`, `useDashFieldNode`,
  `useDashRegister`.** Each of the three field-scoped hooks now carries
  the same comparative table in its JSDoc, plus `@see` cross-references
  to the other two. The intent is to collapse the choice from "search
  docs" to "hover the symbol" — **Meta** for subscribing to per-field
  RHF state (`value`/`error`/`touched`/`dirty`/`submitCount`/
  `allowAutoError`), **Node** for reading Engine node state
  (`visibility`/`disabled`/`value`) for conditional rendering, **Register**
  for wiring a custom input that doesn't go through the Dashforge UI
  wrappers. Pure documentation, no runtime change, no API surface
  change.
- **Test cleanup — Option A (non-null assertion).** The 5 call sites of
  `bridge.register(name)` and the 1 call site of `bridge.isTouched(name)`
  in `DashFormProvider.resolver.test.tsx` now use the non-null assertion
  operator (`!`) on the optional bridge method, since `bridge` itself is
  already guarded by an `if (!bridge) throw` upstream. Drops 11 typecheck
  errors from the spec compile without touching production code or
  bridge types.

### Test totals

- `@dashforge/forms`: **133 / 133** passing (was 128 / 128; +5 from the
  new `bridge.unregister` suite).

### Backwards compatibility

No public API change. No behavioral change. Consumers on `^0.1.8-alpha`
can upgrade to `0.1.9-alpha` with no code change.

## [0.1.6-alpha] — 2026-05-10

### Added

- **`useDashFieldMeta(name)` hook**: canonical per-field subscription. Returns
  `{ value, error, touched, dirty, submitCount, allowAutoError }` and triggers
  a re-render only when the named field's state changes. Backed by
  `useSyncExternalStore` with a primitive-equality cache, so the snapshot
  reference is stable across no-op reads (no tear-loop).

### Changed

- **`DashFormProvider` bridge identity is now stable** across keystrokes. The
  `useMemo` that builds the bridge no longer depends on `valuesVersion` /
  `errorVersion` / `touchedVersion` / `dirtyVersion` / `submitCount` strings —
  reactivity is delegated to per-field listeners (`bridge.subscribeField`)
  instead. Result: `useContext(DashFormContext)` consumers no longer re-render
  on every keystroke.
- Internally maintains stable refs to `errors`, `touchedFields`, `dirtyFields`
  and `submitCount`, plus a `Map<fieldName, Set<listener>>` registry that the
  RHF subscription diffs against to fire only the fields whose state actually
  changed.

### Fixed

- **Bridge cleanup no longer destroys form values on first keystroke.**
  Components calling `bridge.unregister(name)` from a `useEffect` cleanup were
  previously seeing the cleanup fire on every render because the bridge
  identity changed every keystroke. With the stable bridge, plus the
  defer-via-`queueMicrotask` pattern in the UI components, cleanup runs only
  on real unmount.

## [0.1.5-alpha] - 2026-04-04

### Added

- **Resolver Pass-Through**: Added `resolver` prop to `DashFormProvider` to enable schema-based validation via React Hook Form's resolver contract
  - Supports validation libraries like Zod, Yup, Joi, etc. (via `@hookform/resolvers`)
  - Pure pass-through pattern - no validation libraries bundled
  - 100% backward compatible - existing field-level validation continues to work
  - When resolver provided, it becomes the primary validation source per React Hook Form behavior
  - See README.md for usage examples

- **Dynamic Field Arrays (V1)**: Added `useDashFieldArray` hook for managing dynamic lists of form fields
  - Thin adapter over React Hook Form's `useFieldArray` with Dashforge-style API
  - Pre-computed field names (no manual template strings needed)
  - Stable IDs for React keys across operations
  - Type-safe operations: `append`, `remove`, `move`, `insert`, `replace`
  - Dashforge-owned types (`DashFieldArrayItem`, `UseDashFieldArrayReturn`) designed for future optimization without breaking changes
  - **DX improvement only** - does NOT claim performance benefits over raw RHF in V1
  - No modifications to Bridge, Engine, Runtime, or Reactions systems
  - See README.md for usage examples

## [0.1.4-alpha] - 2024-xx-xx

_Initial alpha release - earlier changes not documented_
