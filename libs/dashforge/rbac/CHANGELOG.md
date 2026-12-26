# Changelog — @dashforge/rbac

All notable changes to `@dashforge/rbac` are documented in this file.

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

**Every `@dashforge/*` package moves to `2.0.0` together.** Until now each
library carried its own number and there was no single version to name.
The lockstep is not a preference: internal dependencies are declared with
`workspace:*`, which pnpm rewrites at pack time to the EXACT sibling
version, so publishing a subset would pin a 2.0.0 package to whichever 1.x
its siblings happened to be at, and a consumer resolving two copies of the
engine is a duplicate-React-context failure.

**What this means for you:** upgrade all `@dashforge/*` packages in the
same step. A mixed 1.x / 2.0.0 install will not resolve.

No functional change to the published surface. One test was rewritten:
a case named "should work with inline request object construction"
declared a component, never mounted it, and asserted `typeof boolean`
on an unrelated hook. It now renders the component, which also settles
a question nobody had asked: a conditional permission evaluated without
`resourceData` denies cleanly rather than throwing.

### Fixed

- **A clean checkout could not be built, and a package built from one
  shipped without its types.** `tsBuildInfoFile` sat at the project root
  instead of inside `dist`, so deleting `dist` left the incremental cache
  behind. `tsc --build` then read a valid cache describing declarations
  that no longer existed, declared the project up to date and emitted
  nothing, and any dependent failed with `TS6305`. It survived this long
  only because nothing had ever wiped `dist`: every run reused the
  previous one's output. Verified by deleting every `dist`,
  `.tsbuildinfo` and `out-tsc` in the workspace and building from there.

### Changed

- **Declaration output is deterministic.** `@nx/rollup` hard-codes
  `declaration: true` and `rootDir: projectRoot`, so the bundler emitted a
  second full copy of every declaration under `dist/src` plus a one-line
  `dist/index.d.ts` re-export wrapper, while `tsc` emitted the real flat
  tree. Whichever target ran last decided what the package published.
  `typecheck` now always runs after `build`, emits the declarations and
  drops the copy it makes redundant.

- Build artefacts (`*.d.ts.map`, `*.tsbuildinfo`) are excluded from the
  published tarball.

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
  re-exports under `references`. Keeps `useAccessState` (the
  primary downstream consumer in `@dashforge/tw`) visible to the
  typecheck.

### Fixed

- **`core/errors.ts`**: dropped the trivially-inferable `code: string =`
  type annotation on the `RbacError` constructor parameter
  (`@typescript-eslint/no-inferrable-types`).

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
  unpublished packages).

## [0.2.1-beta] — 2026-05-14

- Version bump for lockstep peer alignment with the workspace `0.2.1-beta`
  bug-fix release (`@dashforge/forms` `DashForm` `resolver` passthrough fix).
  This package has no source change. See the
  [top-level 0.2.1-beta notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#021-beta--2026-05-14).

## [0.2.0-beta] — 2026-05-14

- Version bump for peer alignment with the workspace `0.2.0-beta` release.
- See the
  [top-level 0.2.0-beta notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#020-beta--2026-05-14).
  This package has no source change. `useRbacOptional()` and the rest of
  the public API continue to pass 264 / 264 tests.

## [0.1.9-alpha] — 2026-05-13

- Version bump only. No source change.
- See the
  [top-level 0.1.9-alpha notes](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#019-alpha--2026-05-13)
  for the cross-package release context (test coverage + docs polish;
  zero functional changes). `useRbacOptional()` (added in `0.1.6-alpha`)
  continues to be covered by the existing `@dashforge/rbac` test suite
  (264 / 264 passing).

## [0.1.8-alpha] — 2026-05-13

- Packaging: the published tarball now includes `CHANGELOG.md`.
- Version bump for peer alignment with the rest of the workspace.

## [0.1.7-alpha] — 2026-05-11

- Version bump for peer alignment with the workspace's MUI v9 migration.
  No public API changes.

## [0.1.6-alpha] — 2026-05-10

### Added

- **`useRbacOptional()`** — non-throwing variant of `useRbac()` that returns
  `null` when no `RbacProvider` is present in the tree. Designed to be called
  unconditionally from access-aware hooks (e.g. `useAccessState` in
  `@dashforge/ui`) without violating React's rules of hooks.

## [0.1.5-alpha] and earlier

See git history at <https://github.com/kensaadi/dashforge/commits/main/libs/dashforge/rbac>.
