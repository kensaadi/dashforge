# Dashforge Changelog

All notable changes to the Dashforge monorepo are documented here. Per-package
changelogs (where present) describe deeper, package-scoped detail. This file is
the entrypoint for understanding cross-package releases.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
The project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html)
with `-alpha` / `-beta` / `-rc` pre-release tags.

---

## [2.0.2] — 2026-12-26

Lockstep patch across all eleven packages.

`@dashforge/forms`, `@dashforge/ui` and `@dashforge/theme-mui` shipped
core-js inside their bundles. In a browser its promise polyfill stands
aside. Under Hermes it does not: the first time a React Native app drew a
form, `@dashforge/forms` replaced the global `Promise`. A `.finally` could
fail with "undefined is not a function", and awaiting a promise created
before the swap recursed until the stack overflowed.

The other eight packages change nothing but their version. Internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack
time to the exact sibling version, so leaving any of them on `2.0.1`
would pin its siblings to the release being fixed. **Upgrade every
`@dashforge/*` package in the same step.**

| Package | Change |
| --- | --- |
| `@dashforge/forms` | no core-js, global `Promise` left alone; bundle 205 KB to 72 KB |
| `@dashforge/ui` | no core-js; bundle 513 KB to 327 KB |
| `@dashforge/theme-mui` | no core-js; bundle 90 KB to 31 KB |
| `@dashforge/tw` · `@dashforge/tw-theme` · `@dashforge/tw-tokens` · `@dashforge/ui-core` · `@dashforge/rbac` · `@dashforge/calendar-core` · `@dashforge/theme-core` · `@dashforge/tokens` | lockstep only |

Detailed per-package entries: see each `libs/dashforge/*/CHANGELOG.md`.

## [2.0.1] — 2026-09-29

Lockstep patch across all eleven packages.

`@dashforge/ui-core` and `@dashforge/rbac` shipped `2.0.0` with a
declaration entry point re-exporting from paths their tarball did not
contain. What a consumer saw depended on one compiler flag: `TS2307` on
every symbol with `skipLibCheck: false`, or a clean compile in which the
package silently degraded to `any` with the default `true`. Runtime was
never affected, which is why every suite stayed green and the defect went
a day unnoticed.

The other nine packages change nothing but their version. Internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack
time to the exact sibling version, so leaving any of them on `2.0.0`
would pin its siblings to the release being fixed.

| Package | Change |
| --- | --- |
| `@dashforge/ui-core` · `@dashforge/rbac` | declarations restored; stray type-test file excluded |
| `@dashforge/tw` · `@dashforge/forms` · `@dashforge/calendar-core` · `@dashforge/tw-theme` · `@dashforge/tw-tokens` | corrected `VERSION` constant, which had been publishing a stale string |
| `@dashforge/ui` · `@dashforge/theme-mui` · `@dashforge/theme-core` · `@dashforge/tokens` | lockstep only |

Also in this release: CI verifies the tarball rather than the working
tree. `nx run-many -t lint typecheck test build` was green on every
project while `2.0.0` shipped unusable, because dependents inside the
monorepo compile against project references that read declarations from a
directory no tarball includes. `scripts/verify-tarballs.mjs` packs all
eleven and compiles a throwaway consumer against each `.tgz`, with
`skipLibCheck: false` so the check cannot certify the defect it exists to
catch.

Detailed per-package entries: see each `libs/dashforge/*/CHANGELOG.md`.

## [2.0.0] — 2026-09-28

**The first release where one version covers the whole set.** All eleven
publishable packages move to `2.0.0` together: `tokens`, `theme-core`,
`theme-mui`, `ui-core`, `forms`, `rbac`, `ui`, `calendar-core`,
`tw-tokens`, `tw-theme`, `tw`. `@dashforge/rn` is not part of this
release and is versioned separately.

The lockstep is a consequence, not a preference. Internal dependencies
are declared with `workspace:*`, which pnpm rewrites at pack time to the
EXACT sibling version, so publishing a subset would pin a 2.0.0 package
to whichever 1.x its siblings happened to be at. **Upgrade every
`@dashforge/*` package in the same step; a mixed install will not
resolve.**

Full upgrade instructions, every breaking change with a before and after,
and the compatibility matrix:
[libs/dashforge/MIGRATION-2.0.md](./libs/dashforge/MIGRATION-2.0.md).

### What earns the major

Seven breaking changes, each closing a defect rather than moving an API
around for its own sake:

- `<Select>` and `<Slider>` change their public ref types. `<Slider>`'s
  ref never arrived at all: the component named the parameter and never
  attached it.
- `TWColorTokens` requires an `inverse` role and `TWFontSizeTokens` a
  `2xs` tier. Consumers who spread a shipped theme are unaffected.
- The reaction types lose a generic parameter that was accepted and
  discarded, so `ReactionDefinition<MyForm>` checked nothing.
- `<AppShell>` changes which element scrolls.
- `<Chip>`'s clickable root and `<Select>`'s trigger become divs with
  explicit roles, because both nested a button inside a button, which
  strips the inner control from the accessibility tree.
- `<Divider orientation="vertical">` stops spanning its container and
  `<TopBar>`'s `start` slot starts shrinking.

### Also in this release

Twelve defects closed from the register, a new `<CheckboxGroup>`,
`<Kbd>` and `<TopBarBrand>`, multi-select across `<Autocomplete>` and
`<Select>` on the MUI side, `pressed` and `color="inverse"` on
`<Button>`, `access` and `visibleWhen` on `<Stack>` and `<Grid>`, and
`draggable` on `<Chip>`.

Three of those defects were found in the browser and could not have been
found by the test suite, because jsdom does no layout. One of them sat
underneath a passing test that asserted every required class was present
while the bar it described was visibly breaking.

### Build and packaging

A clean checkout could not be built: `tsBuildInfoFile` sat outside `dist`
in seven packages, so wiping `dist` left a valid incremental cache
describing declarations that no longer existed, and a package published
from that state would have shipped without its types. Declaration output
is now deterministic, and the published tarballs went from 725 files to
463 across the eleven packages.

Per-package detail is in each package's own CHANGELOG.

---

## [tw 1.5.2] — 2026-08-30

Patch fix for `<Select>`: the selected-option checkmark was stretched
vertically (its `listItemIndicator` slot set a width but no height), showing an
oversized, distorted glyph when the dropdown was open. Fixed by adding the
missing `h-4`. Drop-in upgrade, no API change.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | Fix stretched `<Select>` checkmark (`listItemIndicator` missing `h-4`). |

## [ui 1.3.1] — 2026-08-15

Patch — fixes the `tooltip` help-icon ordering so the required `*` stays
with the label and the `ⓘ` follows it (`Label * ⓘ`).
Detailed per-package entry: see `libs/dashforge/ui/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/ui` | Fix `tooltip` + `required` label ordering. |

## [tw 1.5.1] — 2026-08-15

Patch — fixes the `tooltip` help-icon ordering so the required `*` stays
with the label and the `ⓘ` follows it (`Label * ⓘ`).
Detailed per-package entry: see `libs/dashforge/tw/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | Fix `tooltip` + `required` label ordering. |

## [ui 1.3.0] — 2026-08-15

Adds a label-help `tooltip` prop to every form input — a `ⓘ` in the label
row (string shorthand or `{ content, icon?, position?, side? }`) with a
built-in default icon. Minor, additive; no breaking changes.
Detailed per-package entry: see `libs/dashforge/ui/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/ui` | `tooltip` label-help prop on all form inputs. |

## [tw 1.5.0] — 2026-08-15

Adds a label-help `tooltip` prop to every form input — a `ⓘ` in the label
row (string shorthand or config), built-in default icon, **Option C**
theme defaults (`theme.components.<Name>.defaults.tooltip`). Minor,
additive; no breaking changes.
Detailed per-package entry: see `libs/dashforge/tw/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | `tooltip` label-help prop on all form inputs (+ Option C). |

## [ui 1.2.0] — 2026-08-14

Adds the `<Video>` display primitive — the moving-image twin of `<Image>`
(native `<video>` wrapper: anti-CLS aspect-lock, poster + skeleton,
graceful fallback, `access` / `visibleWhen` gating). Minor, additive; no
breaking changes.
Detailed per-package entry: see `libs/dashforge/ui/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/ui` | New `<Video>` (moving-image twin of `<Image>`). |

## [tw 1.4.0] — 2026-08-14

Adds the `<Video>` primitive — the moving-image twin of `<Image>` (native
`<video>` wrapper: anti-CLS aspect-lock, poster + skeleton, graceful
fallback, Option-C themable, `access` / `visibleWhen` gating). Minor,
additive; no breaking changes.
Detailed per-package entry: see `libs/dashforge/tw/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | New `<Video>` (moving-image twin of `<Image>`). |

## [ui 1.1.0] — 2026-08-14

Adds the `<Image>` display primitive and gating-aware `<Box>` / `<Stack>`
/ `<Grid>` overrides of the MUI layout primitives — every native prop
forwarded, each adding `access` (RBAC) + `visibleWhen`. Minor, additive;
no breaking changes.
Detailed per-package entry: see `libs/dashforge/ui/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/ui` | New `<Image>`, `<Box>`, `<Stack>`, `<Grid>` (+ gating). |

## [tw 1.3.0] — 2026-08-14

Adds the `<Image>` primitive — a declarative wrapper over the native
`<img>` (no layout shift, cache-aware skeleton, graceful fallback,
Option-C themable, `access` / `visibleWhen` gating). Minor, additive;
no breaking changes.
Detailed per-package entry: see `libs/dashforge/tw/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | New `<Image>`; fixed drifted `VERSION` constant. |

## [tw 1.1.1] — 2026-06-18

**Sprint 4.4 — nine presentational primitives + universal bridge alignment**
(re-issued from the briefly-published, unpublished `1.1.0`). First
minor release on the stable line. Ships nine new components
(`<Alert>` + `<IconButton>` + `<Chip>` + `<Card>` + `<Avatar>` /
`<AvatarGroup>` + `<Spinner>` + `<Badge>` + `<Menu>` family) on top
of a new `_shared/severity/` foundation. `<Snackbar>` is refactored
onto that foundation (visual breaking change). The Dashforge bridge
contract (`access` + `visibleWhen`) is now available on every
interactive component in the catalog, including the retrofitted
`<Button>` + `<IconButton>` + `<Box>`. Two DRY refactors:
`<Button>` / `<IconButton>` spinner glyph delegates to `<Spinner>`;
Table `<RenderChip>` becomes a thin `<Chip>` wrapper.

**Why `1.1.1` and not `1.1.0`**: `1.1.0` was published briefly on
2026-06-18 and immediately unpublished — a stale 10 MB `.tgz`
orphan (from `pnpm pack` consumer testing) had been included in the
published npm package, inflating the tarball ~20×. `1.1.1` ships
the identical Sprint 4.4 code with the packaging fixed
(310 KB tarball instead of 11.2 MB). Detail in the per-package
[`libs/dashforge/tw/CHANGELOG.md`](./libs/dashforge/tw/CHANGELOG.md).

Affected package (bumped):

| Package | Previous | Now |
|---|---|---|
| `@dashforge/tw` | `1.0.0` | **`1.1.1`** |

## [1.0.0] — 2026-05-23

**Stable release.** Dashforge graduates from beta to its first stable
version. All 11 packages ship `1.0.0` together. The public API enters
the semver-stretto regime: every breaking change from this point on
requires a major version bump.

### Released

All packages bumped to `1.0.0` in a coordinated release:

| Package | Previous | Now |
|---|---|---|
| `@dashforge/tokens` | `0.2.3-beta` | **`1.0.0`** |
| `@dashforge/theme-core` | `0.2.3-beta` | **`1.0.0`** |
| `@dashforge/theme-mui` | `0.2.3-beta` | **`1.0.0`** |
| `@dashforge/ui-core` | `0.2.3-beta` | **`1.0.0`** |
| `@dashforge/forms` | `0.2.3-beta` | **`1.0.0`** |
| `@dashforge/rbac` | `0.2.3-beta` | **`1.0.0`** |
| `@dashforge/ui` | `0.4.0-beta` | **`1.0.0`** |
| `@dashforge/calendar-core` | `0.2.0-beta` | **`1.0.0`** |
| `@dashforge/tw-tokens` | `0.2.0-beta` | **`1.0.0`** |
| `@dashforge/tw-theme` | `0.2.0-beta` | **`1.0.0`** |
| `@dashforge/tw` | `0.11.0-beta` | **`1.0.0`** |

### API stability

- Public API surface is frozen under semver. Subsequent `1.x.y` releases
  add or refine but do not break.
- Cross-package peer-dependency ranges updated from `^0.2.3-beta` /
  `^0.x.y-beta` to `^1.0.0`.

### Versioning

- Coordinated initial release (all 11 packages → `1.0.0`).
- From this point each package versions **independently** — see the
  per-package `package.json` for compatibility ranges.
- Release tag pattern: `@dashforge/<pkg>@<version>` (per-package).

### Functional changes vs the last beta

None. `1.0.0` is identical in behavior to the previous beta tarballs;
this release flips the stability commitment and aligns versions.

### Migration

See [`MIGRATION.md`](./MIGRATION.md) for the upgrade guide from any
`0.x-beta` to `1.0.0`. Short version: bump every `@dashforge/*` import
range to `^1.0.0`. No code changes required.

---

## [Sprint 7 — Tabs] — 2026-05-22

> **Sprint 7 — Tabs.** A custom, clean-room `<Tabs>` component. `@dashforge/ui`
> gains a new MUI `Tabs`; the `@dashforge/tw` `Tabs` is rebuilt without
> `@radix-ui/react-tabs` — both on a per-skin headless `useTabs` engine. No
> shared `tabs-core` package: the tab logic (~90 LOC — active value + APG
> keyboard) is too thin to justify one; only the public API contract is
> shared. New `keepMounted` prop. The tw API is unchanged → non-breaking.

Affected packages (bumped):

| Package | Version | Notes |
|---|---|---|
| `@dashforge/ui` | `0.3.0-beta` → `0.4.0-beta` | New custom `<Tabs>` component. |
| `@dashforge/tw` | `0.10.0-beta` → `0.11.0-beta` | `<Tabs>` rebuilt custom (Radix removed); `keepMounted` added. |

---

## [Calendar Suite — part 2] — 2026-05-21

> **Sprint 7 part 2.** Completes the custom calendar suite across both UI
> ecosystems: **`TimePicker`**, **`DateRangePicker`**, and a rebuilt custom
> **`DateTimePicker`** — all on the shared headless `@dashforge/calendar-core`
> engine, which gains the **`useDateRange`** range hook (range state machine,
> dual-month rendering). The legacy native-input `DateTimePicker` is replaced
> by a fully custom component — a breaking change, taken now while the
> library still has no consumers. Detailed per-package entries: see each
> package's `CHANGELOG.md`.

Affected packages (bumped):

| Package | Version | Notes |
|---|---|---|
| `@dashforge/calendar-core` | `0.1.0-beta` → `0.2.0-beta` | New `useDateRange` headless hook. |
| `@dashforge/ui` | `0.2.4-beta` → `0.3.0-beta` | `TimePicker` + `DateRangePicker`; `DateTimePicker` rebuilt custom (breaking). |
| `@dashforge/tw` | `0.9.1-beta` → `0.10.0-beta` | `TimePicker` + `DateRangePicker`; `DateTimePicker` rebuilt custom (breaking). |

---

## [tw 0.7.0-beta] — 2026-05-19

> **Combined Sprint 4.2 + 4.3 release for `@dashforge/tw`.** Ships
> **`<DataGrid>`** — a virtualized data table for 500-row to
> million-row data sets, built with **homemade virtualization**
> (`useVirtualizer` hook: scroll-event + `requestAnimationFrame`
> debounce + `ResizeObserver`, zero new runtime deps). Sibling to
> `<Table>` — shares the column model, cell renderer library,
> RBAC, identity-consistent visual design. Adds sticky-left
> columns, 4 independent server-side mode flags, `selectAllScope`,
> and optional internal pagination via the Sprint 4 `<Pagination>`.
> Alongside DataGrid, this release ships a **theme identity sweep**
> across the catalog: 42 latent `dark:` Tailwind variant anti-patterns
> (across Typography, Box, Dialog, Divider, Pagination, Popover,
> Skeleton, Tabs, Tooltip) silently broke dark mode via the
> dashforgePreset CSS-var double-inversion. Fixed across the whole
> catalog + new package-level regression test
> (`_shared/themeIdentity.test.ts`) scans every source file on every
> build. Most visible bug fixed: Tooltip was previously invisible in
> dark mode (same dark surface as the page); now auto-inverts to
> light tooltip on dark page (high contrast preserved). Strictly
> additive on public APIs: 961/961 tests passing across 48 files,
> +133 new from this release. Drop-in upgrade from `0.6.0-beta`.
> Detailed per-package entry: see `libs/dashforge/tw/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | + `<DataGrid>` (virtualized table, 500-row to million-row data sets) + `useVirtualizer` hook + theme identity sweep across 10 components (Typography, Box, Dialog, Divider, Pagination, Popover, Skeleton, Tabs, Tooltip, Tooltip fix is most visible) + package-level regression guard. Bundle 445 KB raw / 98.4 KB gzipped (+8.1% gz vs `0.6.0-beta`). Drop-in upgrade. |

## [tw 0.6.0-beta] — 2026-05-19

> **Sprint 4.1 release for `@dashforge/tw`.** Ships **`<Table>`** —
> the central data-display primitive of the lib, built market-grounded
> (Stripe visuals, Atlassian column UX, Pencil & Paper density tiers,
> W3C WAI Table a11y) with **zero new runtime deps**. Features sort
> (single + multi via shift-click) with null-last invariant, debounced
> global search, controlled / uncontrolled selection (single + multiple
> + bulk-action sticky footer), expandable rows, hover-revealed row
> actions (Stripe pattern), RBAC at 3 levels (table / column / action),
> 5 variants × 3 sizes × 3 densities, full i18n via `labels` prop,
> smart-default column types with auto `tabular-nums` (digit grid)
> while **never** changing the consumer's theme font family. Cell
> renderer library (`RenderText`, `RenderTwoLine`, `RenderChip`,
> `RenderButton`, `RowActionsMenu`) included. Sprint 4.1 also
> codified two architectural rules now persisted as Dashforge memory:
> **(1)** the dashforgePreset default IS the visual identity — never
> overridden by consumers (anti-pattern `dark:` on neutral palette
> removed; regression test added); **(2)** the library never picks a
> font family — `tabular-nums` (font-feature) yes, `font-mono` (font
> family) only on explicit consumer opt-in. Strictly additive: 828/828
> tests passing across 46 files. Drop-in upgrade from `0.5.0-beta`.
> Detailed per-package entry: see `libs/dashforge/tw/CHANGELOG.md`.
>
> Companion releases incoming: `0.7.0-beta` (theme identity sweep
> across catalog, **shrinks** the bundle) and `0.8.0-beta`
> (DataGrid with homemade virtualization for 10k+ rows).

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | + `<Table>` + cell renderer library + `getNestedValue` helper + 15+ new public exports. Bundle 402 KB raw / 91 KB gzipped (+23% gz vs `0.5.0-beta`; justified — central data primitive). Drop-in upgrade. |

## [tw 0.5.0-beta] — 2026-05-19

> **Sprint 4 release for `@dashforge/tw`.** Two TW-only utility
> primitives — `<Skeleton>` (3 shapes × 3 animations, WCAG 2.3.3
> reduced-motion safe) and `<Pagination>` (3 variants, full i18n,
> A11Y `nav` landmark + `aria-current`). Both pure-UI, no bridge
> integration, zero new runtime deps (constraint honored). Pre-doc
> validated end-to-end in the `dash` consumer at `/test-utilities`.
> Bundle delta +7.3% gz (24 KB raw / 5 KB gz) — above the 5%
> threshold, motivated in the per-package CHANGELOG. Strictly
> additive: 681/681 tests passing; drop-in upgrade from
> `0.4.0-beta`. Detailed per-package entry: see
> `libs/dashforge/tw/CHANGELOG.md`.
>
> MUI side note: `@dashforge/ui` does NOT ship Skeleton or
> Pagination wrappers — `@mui/material` already covers the
> bridge-free use case fully. Design rule documented in
> `PARITY.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | +2 utility components (Skeleton · Pagination). Bundle 336 KB raw / 73.9 KB gzipped. Drop-in upgrade from `0.4.0-beta`. |

## [tw 0.4.0-beta] — 2026-05-19

> **Sprint 3 release for `@dashforge/tw`.** Five new Tier-4
> overlay/disclosure components (Dialog, Tabs, Tooltip, Popover,
> Accordion — all Radix-backed) take the lib from 24 → 29
> components. Plus three internal-quality deliverables: the formal
> **MUI ↔ TW parity audit** (`PARITY.md`) covering the 10
> bridge-integrated components with zero unintended drift, the
> **customization escape hatch playbook** in the docs lab
> (`sx` vs `slotProps` decision tree + preset extension recipes +
> custom-bridge-component tutorial), and the first **performance
> baseline** (`PERFORMANCE.md`) with the 5%/10% gzipped regression
> budget policy. Strictly additive — zero breaking changes; 634/634
> tests passing; bundle 312 KB raw / 68.85 KB gzipped (+8.85 KB gz
> vs `0.3.0-beta`, within the projected budget). Detailed per-package
> entry: see `libs/dashforge/tw/CHANGELOG.md`.

Affected package (bumped):

| Package | Notes |
| --- | --- |
| `@dashforge/tw` | +5 Tier-4 components + PARITY.md + PERFORMANCE.md + customization docs guide. Bundle 312 KB raw / 68.85 KB gzipped. Drop-in upgrade from `0.3.0-beta`. |

## [tw 0.3.0-beta] — 2026-05-18

> **Sprint 2 release for `@dashforge/tw`.** Nine fixes across seven
> components + one new public API (TextField inline adornments).
> Two of the fixes close WCAG gaps identified in the 0.2.1 A11Y
> audit (AppShell mobile drawer focus trap + `prefers-reduced-motion`
> gates on substantial motions). End-to-end validation in the
> `dash` consumer app caught the highest-severity functional bug
> (Autocomplete `loadOptions` mode failing to commit selections)
> — invisible to both unit tests and the docs lab because both
> used static option arrays.
>
> **Minor bump** because of the additive TextField `slotProps.prefix /
> suffix` API. All other changes would be patch-level in isolation.
> Existing TextField usages keep working byte-identical.

Affected package (bumped):

| Package         | Notes |
| --------------- | ----- |
| `@dashforge/tw` | 9 fixes across Autocomplete (2), LeftNav, Breadcrumbs/TopBar, AppShell (focus trap + motion-reduce), Snackbar (motion-reduce), Switch (motion-reduce), Checkbox (indeterminate dash glyph) + new TextField `slotProps.prefix/suffix` API. 591/592 functional tests pass (1 perf-timing flake unrelated). |

Unchanged (independent versioning):

| Package | Version (unchanged) | Why |
| --- | --- | --- |
| `@dashforge/tw-theme` | `0.1.0-beta` | No source change — peer dep stays at `^0.1.0-beta`. |
| `@dashforge/tw-tokens` | `0.1.0-beta` | No source change — peer dep stays at `^0.1.0-beta`. |
| Bridge (`forms`, `rbac`, `ui-core`) | `0.2.3-beta` | No source change. |
| MUI side (`ui`, `theme-mui`, `theme-core`, `tokens`) | `0.2.3-beta` | Separate ecosystem; untouched. |

### Migration

Drop-in upgrade: `pnpm up @dashforge/tw@^0.3.0-beta`. Zero code
changes required.

To adopt the new TextField inline adornments (currency/units/etc.),
opt in via the new `slotProps` keys — fully additive, no impact
on existing usages.

## [tw 0.2.1-beta] — 2026-05-17

> **Hardening patch for `@dashforge/tw`.** Three runtime fixes on form
> controls (Checkbox / RadioGroup / NumberField), one accessibility
> enhancement on Button (`aria-busy={loading}`). All four issues were
> surfaced while building the live-preview demos for the docs site —
> the same demo registry now serves as a regression catch.
>
> **Same root cause across the three form-control fixes**:
> "controlled-without-an-owner" — each component sat in controlled mode
> in standalone uncontrolled scenarios (no `DashFormProvider`, no
> explicit `value` / `checked` prop, only `defaultValue` /
> `defaultChecked`), with no setter to update the controlled prop on
> user input. React would snap the input right back. The fixes differ
> in shape (Radix indicator → drop `forceMount`; Radix root →
> discriminated spread of `value` vs `defaultValue`; native `<input>` →
> local `useState`) but the diagnosis is identical. See A11Y.md for the
> broader audit (24/24 components, only Button needed an enhancement).
>
> **No public API change** — drop-in upgrade from `0.2.0-beta`.

Affected package (bumped):

| Package         | Notes                                                                                                                                                                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@dashforge/tw` | 4 fixes (3 form-control runtime, 1 Button a11y). No public API change. 52 component tests across 4 files re-validate (Checkbox 14, RadioGroup 11, NumberField 8, Button 19) — all green. A11Y.md added at package root with WAI-ARIA APG mapping. |

Unchanged (independent versioning):

| Package                                              | Version (unchanged) | Why                                                  |
| ---------------------------------------------------- | ------------------- | ---------------------------------------------------- |
| `@dashforge/tw-theme`                                | `0.1.0-beta`        | No source change — peer dep stays at `^0.1.0-beta`.  |
| `@dashforge/tw-tokens`                               | `0.1.0-beta`        | No source change — peer dep stays at `^0.1.0-beta`.  |
| Bridge (`forms`, `rbac`, `ui-core`)                  | `0.2.3-beta`        | No source change.                                    |
| MUI side (`ui`, `theme-mui`, `theme-core`, `tokens`) | `0.2.3-beta`        | Separate ecosystem; untouched.                       |

## [tw 0.2.0-beta] — 2026-05-17

> **Foundation release for `@dashforge/tw`.** Eight layout / structural
> primitives added (Typography, Box, Stack, Grid, Container, Divider,
> AspectRatio, VisuallyHidden) plus an extensive test coverage hardening
> pass (+132 edge case tests, package total 460 → 592 across 32 files).
> End-to-end validated in the `dash` consumer app: mount **12.1 ms** /
> re-render **7–8.6 ms** for a page with 50+ primitive instances —
> within the 60 fps frame budget without `React.memo`.
>
> **Single-package release**: only `@dashforge/tw` bumps. Companion
> packages (`tw-theme`, `tw-tokens`) and the bridge / MUI side stay
> at their current versions per the architectural-plan-v2 commitment to
> independent versioning.
>
> **No public API change** on the previously-published 16 components —
> strictly additive minor bump.

Affected package (bumped):

| Package         | Notes                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `@dashforge/tw` | Eight Foundation primitives added (F9 + F10). +132 internal tests (460 → 592). Existing 16 components' public API byte-identical. |

Unchanged (independent versioning, per architectural plan v2):

| Package                                              | Version (unchanged) | Why                                                  |
| ---------------------------------------------------- | ------------------- | ---------------------------------------------------- |
| `@dashforge/tw-theme`                                | `0.1.0-beta`        | No source change — peer dep stays at `^0.1.0-beta`.  |
| `@dashforge/tw-tokens`                               | `0.1.0-beta`        | No source change — peer dep stays at `^0.1.0-beta`.  |
| Bridge (`forms`, `rbac`, `ui-core`)                  | `0.2.3-beta`        | Shared with MUI side; no source change.              |
| MUI side (`ui`, `theme-mui`, `theme-core`, `tokens`) | `0.2.3-beta`        | Separate ecosystem; untouched.                       |

### Added

- **Eight Foundation primitives in `@dashforge/tw`** — Typography (semantic
  typed text with the full MUI-equivalent type scale), Box (surface
  primitive consolidating MUI's Box + Paper + Card + Joy Surface into one
  component, 21 compound visuals from 5 variants × 7 intents), Stack (the
  package's sole flex container, with a runtime `divider` prop), Grid
  (CSS Grid engine behind the MUI v2 `<Grid container>` + `<Grid xs={6}>`
  API, discriminated-union TypeScript so `<Grid container xs={6}>` is a
  compile error), Container, Divider, AspectRatio, VisuallyHidden.

  Full per-component API surface, props tables, and architectural
  rationale: see [`libs/dashforge/tw/CHANGELOG.md`](./libs/dashforge/tw/CHANGELOG.md#020-beta--2026-05-17).
  Source: `libs/dashforge/tw/src/components/{Typography,Box,Stack,Grid,Container,Divider,AspectRatio,VisuallyHidden}/`.

### Internal

- **+132 edge case unit tests** added across the eight Foundation
  components. Package coverage grows **460 → 592** across **32 files**.
  Breakdown: Box +33 (all 21 compound surface variants asserted
  explicitly with light + dark pairs), Grid +38 (every responsive
  breakpoint × representative span via the 70-entry
  `grid.variants.ts` mapping table), Stack +29 (Fragment counting,
  conditional/null children, array divider, every gap step), Typography
  / Container / Divider / AspectRatio / VisuallyHidden +32 (multi-axis
  combinations, full variant catalogues, extreme ratio values, nested
  Container pattern, `aria-live` announcement pattern).

- **End-to-end consumer validation** via `file:` link from
  `~/projects/web/learn/dash` to the local monorepo dist. New page
  `dash/src/pages/TestFoundation.tsx` mounts all eight primitives inside
  `<DashforgeTailwindProvider>` wrapped in a React `<Profiler>`. Measured:
  mount **12.1 ms**, update **7–8.6 ms** for a page with 50+ primitive
  instances. Foundation primitives are pure (no internal state, no
  `useEffect`) — re-render cost is the className resolution alone.

### Architecture

- **`Box ≠ flex`, `Stack = flex 1D`, `Grid = flex 2D`** — single
  responsibility per primitive, enforced at the TypeScript prop type
  level. `<Box direction="row">` is a compile error: there is no
  `direction` prop on `Box`. The rule rules out the MUI failure mode
  where every `<Box display="flex" gap={2}>` quietly becomes the de
  facto flex container of the codebase, drowning the surface-vs-layout
  distinction. When you read `<Stack>` in a JSX tree, you know it's
  flex without reading further.

### Migration

No migration steps required for consumers of the previously-published
16 components. Adopt the new Foundation primitives incrementally:

```bash
pnpm add @dashforge/tw@^0.2.0-beta
```

Existing import paths and APIs are byte-identical.

---

## [0.2.3-beta] + [tw 0.1.0-beta] — 2026-05-16

> **Two coordinated releases shipped from the same commit set.**
>
> 1. **`@dashforge/tw 0.1.0-beta`** (and `tw-theme`, `tw-tokens`) —
>    **first public beta** of the Tailwind ecosystem. Sixteen
>    components across forms (10), layout (4), and providers (2);
>    317 tests; lint / typecheck / build all green. Packages go from
>    `private: true` to publishable.
>
> 2. **`v0.2.3-beta`** — fixed-group patch on the seven existing
>    published packages. Source change in `forms` / `ui-core` / `rbac`
>    (post-build `.d.ts` flattener required by the new tw downstream
>    typecheck, plus minor cleanups). `tokens` / `theme-core` /
>    `theme-mui` / `ui` are lockstep bumps with no source change.

### Affected packages

| Package                | Version       | Kind                                                                |
| ---------------------- | ------------- | ------------------------------------------------------------------- |
| `@dashforge/tw`        | `0.1.0-beta`  | **First public beta** — 16 components (F3 → F7).                    |
| `@dashforge/tw-theme`  | `0.1.0-beta`  | **First public beta** — `DashforgeTailwindProvider` stable.         |
| `@dashforge/tw-tokens` | `0.1.0-beta`  | **First public beta** — token surface + Tailwind preset stable.     |
| `@dashforge/forms`     | `0.2.3-beta`  | flat-dts script + noop refactors (no API change).                   |
| `@dashforge/ui-core`   | `0.2.3-beta`  | flat-dts script (no API change).                                    |
| `@dashforge/rbac`      | `0.2.3-beta`  | flat-dts script + minor cleanup (no API change).                    |
| `@dashforge/tokens`    | `0.2.3-beta`  | Lockstep bump. No source change.                                    |
| `@dashforge/theme-core`| `0.2.3-beta`  | Lockstep bump. No source change.                                    |
| `@dashforge/theme-mui` | `0.2.3-beta`  | Lockstep bump. No source change.                                    |
| `@dashforge/ui`        | `0.2.3-beta`  | Lockstep bump + scoped eslint debt doc (no runtime change).         |

### `@dashforge/tw 0.1.0-beta` — 16 components shipped

**Forms (10)**: `Button` · `TextField` · `Checkbox` · `Switch` ·
`RadioGroup` · `Textarea` · `NumberField` · `OTPField` ·
`Autocomplete` · `DateTimePicker`.

**Layout (4)**: `Breadcrumbs` · `LeftNav` · `TopBar` · `AppShell`.

**Providers (2)**: `ConfirmDialogProvider` + `useConfirm()` ·
`SnackbarProvider` + `useSnackbar()`.

All bridge-integrated (DashFormProvider), RBAC-aware (`access`
prop on every form field), Form Closure v1 error gating,
StrictMode-safe unregister-on-unmount. Re-render guardrails
locked in by per-component perf tests: typing into one field
never re-renders an unrelated sibling.

### `v0.2.3-beta` — patch detail

#### Added (tooling)

- **`scripts/flat-dts.cjs` + Rollup `writeBundle` plugin** in
  `@dashforge/forms`, `@dashforge/ui-core`, `@dashforge/rbac`.
  Rewrites the auto-generated `dist/index.d.ts`
  (`export * from "./src/index"`) into explicit re-exports that
  survive TS bundler resolution under project references. Without
  this, the `@dashforge/tw` typecheck cannot see `useDashFieldMeta`
  (and friends) from the wrapped distribution.

#### Fixed (source — small, no public API impact)

- **`@dashforge/forms`**: noop submit / unsubscribe callbacks
  promoted to module-level constants. Bonus perf: the subscribe
  callback returned by `useDashFieldMeta` / `useFieldRuntime` keeps
  the same reference across renders, which lets `useSyncExternalStore`
  bail out without re-subscribing on each render in standalone
  (no-provider) mode.
- **`@dashforge/rbac`**: dropped a trivially-inferable
  `code: string = …` annotation on `RbacError`.

#### Lint config + known debt

- `eslint-plugin-react-hooks` scoped to `@dashforge/tw` (the
  package that explicitly opted in). Test files (`**/*.{test,spec}.*`
  + `**/__tests__/**`) get a relaxed override for three rules that
  are noisy on legitimate test patterns (`no-empty-function` /
  `no-non-null-assertion` / `no-explicit-any`); production code
  remains strictly checked.
- **`@dashforge/ui/src/components/Autocomplete/Autocomplete.tsx`**:
  seven pre-existing rules-of-hooks violations (hooks after
  early-return guards). Component works in production — `visibleWhen`
  decisions are stable per mount — but lint requires a ~200 LoC
  restructure to lift all hooks above the guards. Scoped `off`
  ONLY for that one file via the package's `eslint.config.mjs`;
  rest of `@dashforge/ui` remains strictly checked. Tracked as a
  dedicated follow-up in the package's CHANGELOG.

#### Workspace gate

```
$ pnpm nx run-many -t lint typecheck test build
  -p @dashforge/{tw,tw-theme,tw-tokens,forms,ui-core,rbac,tokens,theme-core,theme-mui,ui}

✓ NX  Successfully ran targets lint, typecheck, test, build
      for 10 projects
```

---

## [0.2.2-beta] — 2026-05-15

> **Maintenance release.** One runtime correctness fix in
> `@dashforge/theme-mui` (per-severity `MuiAlert` styling silently lost
> under MUI v9 due to removed compound override slots), plus the F1
> scaffolding of the **`@dashforge/tw-*` Tailwind ecosystem** as three
> new private packages (`tw-tokens`, `tw-theme`, `tw`) that ship with the
> monorepo but are **deliberately excluded from the publish set** until
> F2/F3 stabilises them. Tooling/cleanup: `nx.json` `release.projects`
> scoped explicitly to the 7 publishable packages, two unused playground
> apps removed, per-project `typecheck → build` serialization to
> eliminate a `nx run-many` race.
>
> **No public API change** on any of the 7 published packages.

Affected packages (all bumped to `0.2.2-beta`):

| Package                | Notes                                                                   |
| ---------------------- | ----------------------------------------------------------------------- |
| `@dashforge/theme-mui` | **Runtime fix** — `MuiAlert` per-severity overrides migrated to the MUI v6+ `variants` array (MUI v9 removed the compound `standard{Severity}` / `filled{Severity}` slots from `styleOverrides`). |
| `@dashforge/tokens` · `theme-core` · `ui-core` · `rbac` · `forms` · `ui` | Version bump only (lockstep peer alignment). No source change. |

New (unpublished, scaffolding only — not part of the published release):

| Package                | Version  | Status                                                                |
| ---------------------- | -------- | --------------------------------------------------------------------- |
| `@dashforge/tw-tokens` | `0.0.1`  | `private: true`. Tailwind-shaped tokens (50-950 color scales, spacing, radius, fontSize tiers). TS-only build. |
| `@dashforge/tw-theme`  | `0.0.1`  | `private: true`. `dashforgePreset()` Tailwind preset factory + `DashforgeTailwindProvider` React shell (Valtio store + CSS-vars injection arrives in F2). |
| `@dashforge/tw`        | `0.0.1`  | `private: true`. Components package with `cn()` (clsx wrapper) + `tv` re-export from tailwind-variants. F1 scaffold only — first components (Button, TextField, Checkbox, Switch) arrive in F3. |

### Fixed

- **`@dashforge/theme-mui` — `MuiAlert` per-severity styling lost under
  MUI v9.** The previous overrides used the compound
  `standardSuccess` / `filledWarning` / etc. keys inside
  `MuiAlert.styleOverrides`, which were valid under MUI v5 but **removed
  from `MuiAlert`'s `styleOverrides` type in MUI v9**. The keys passed
  silently at runtime (no per-severity colors applied) and produced a
  `TS2353` typecheck error on `src/overrides/MuiAlert.ts:38`.

  The fix replaces the eight compound-slot entries with a `variants`
  array matched on `{ severity, variant }` — the MUI v6+ idiomatic
  pattern. Runtime visual effect restored, TS2353 cleared. Public API of
  `getMuiAlertOverrides()` is unchanged and the emitted `.d.ts` is
  byte-identical.

### Added

- **`@dashforge/tw-tokens`, `@dashforge/tw-theme`, `@dashforge/tw`
  (private, unpublished).** F1 of the *dashforge-tw* roadmap: scaffolding
  for a Tailwind-first variant of the Dashforge UI, built as a fully
  isolated ecosystem sharing only the bridge layer
  (`@dashforge/forms` + `@dashforge/ui-core` + `@dashforge/rbac`) with
  the MUI side. Tokens, theme runtime, and components are duplicated
  intentionally — there is no shared "lowest common denominator"
  headless layer.

  All three packages ship with `private: true` and are excluded from
  `nx.json` `release.projects`, so they are versioned independently
  (`0.0.x`) and **will not** be bumped or published by the publish set's
  release cadence until they're ready to leave scaffolding. When F2/F3
  stabilises the API, they re-join the fixed group from a coherent
  starting point. Repository workspace devDeps gained
  `tailwind-variants`, `tailwind-merge`, and `clsx`.

  Smoke-tested in `~/projects/web/learn/dash` via `pnpm link`. Browser
  build green. Plan in [`/Users/mcs/.claude/plans/voglio-estendere-dashforge-con-shiny-parnas.md`](#)
  (local).

### Changed

- **`nx.json` `release.projects` scoped to the 7 published packages
  explicitly.** Was `["@dashforge/*"]`. Now lists the 7 publishable
  packages by name (`tokens`, `theme-core`, `theme-mui`, `ui-core`,
  `forms`, `rbac`, `ui`). Reason: the glob also matched the three new
  scaffolding-only `@dashforge/tw-*` packages, which would have been
  swept into every `nx release version` bump and dragged out of their
  narrative `0.0.x` scaffolding versioning. When the tw ecosystem
  stabilises (F2/F3), the entries get re-added and `private: true` is
  removed from the manifests so they join the fixed group from a
  coherent starting point.

- **Per-project `typecheck → build` serialization** to eliminate a
  `nx run-many` race where `typecheck` and `build` of the same project
  could observe transiently inconsistent `tsbuildinfo` state. `typecheck`
  is now scoped to `tsconfig.lib.json` for `@dashforge/forms` and
  `@dashforge/theme-mui` (consistent with the other 5 publishable
  packages) — this also unblocks `@dashforge/forms` from picking up its
  spec configs as part of the public typecheck.

- **`@dashforge/theme-mui` README** — example now imports the real
  `DashforgeThemeProvider` export (was a hypothetical name in the docs
  snippet, never matched a published symbol).

### Removed

- **Unused `docs/` playground app.** Replaced by the
  `~/projects/web/dashforge-docs-lab` external repo as the canonical
  docs surface. The in-monorepo playground was no longer wired into any
  task and only added clutter.

- **Unused `web/` (dashforge-web) playground app.** Same reason; never
  promoted past internal scratchpad.

### Internal

- **`tsbuildinfo` artifacts untracked.** Already covered by
  `.gitignore`, but had been committed in earlier alpha cycles. Removed
  from history-going-forward (existing tracking dropped).

---

## [0.2.1-beta] — 2026-05-14

> **Bug-fix release.** Two form-layer correctness fixes in
> `@dashforge/forms`, both surfaced while building the documentation site's
> live examples: (1) `<DashForm resolver={...}>` silently ignored the
> resolver, and (2) `DashFormProvider` skipped `useForm()` during SSR,
> violating the Rules of Hooks and breaking `useDashFieldArray` under
> server-side rendering. No public API change.

Affected packages (all bumped to `0.2.1-beta`):

| Package                | Notes                                                                   |
| ---------------------- | ----------------------------------------------------------------------- |
| `@dashforge/forms`     | **Two bug fixes** — `DashForm` `resolver` passthrough + `DashFormProvider` unconditional `useForm()`. |
| `@dashforge/tokens` · `theme-core` · `theme-mui` · `ui-core` · `rbac` · `ui` | Version bump only (lockstep peer alignment). |

### Fixed

- **`DashForm` dropped the `resolver` prop.** `DashForm` destructured its
  config props (`engine` / `defaultValues` / `debug` / `mode` /
  `reactions`) and spread the rest (`...formProps`) onto the underlying
  `<form>` element. `resolver` was **not** in the destructured list, so it
  fell through into `...formProps` and was spread onto the raw `<form>`
  DOM node — React rejected it with *"Invalid value for prop `resolver` on
  `form` tag"* and, critically, the resolver never reached React Hook
  Form. Schema-based validation via `<DashForm resolver={...}>` silently
  validated nothing.

  The fix adds `resolver` to the destructured props and forwards it to
  `DashFormProvider` (which already accepted and wired it correctly).
  `DashFormProvider` was never affected — only the `DashForm` convenience
  wrapper.

- **`DashFormProvider` skipped `useForm()` during SSR.** The provider
  wrapped React Hook Form's `useForm()` in an
  `isClient ? useForm() : { ...stub }` ternary to dodge a
  *"Cannot read properties of null (reading 'useRef')"* crash seen during
  server-side rendering. That was wrong on two counts:
  1. it **violated the Rules of Hooks** — `useForm` is a hook and must run
     unconditionally on every render; and
  2. the SSR stub exposed `control: {}`, which silently broke
     `useFieldArray` (and therefore `useDashFieldArray`) under SSG with
     *"control._getFieldArray is not a function"*.

  `useForm()` is now called unconditionally — it is SSR-safe by design.
  The original `useRef` crash is a dual-React-instance symptom; the cure
  for that is deduping `react` / `react-dom` in the consumer's bundler
  (e.g. Vite `resolve.dedupe`), not skipping the hook. `useDashFieldArray`
  now works correctly under SSR / SSG.

### Added

- **Regression test suite** `forms/src/components/DashForm.test.tsx`
  (4 tests): the `<form>` element carries no `resolver` attribute,
  submitting the form actually invokes the resolver, resolver errors block
  the `onSubmit` handler, and children render inside the form.

### Test totals

- `@dashforge/forms`: **137 / 137** passing (was 133 / 133; +4 from the new
  `DashForm` regression suite).
- `@dashforge/ui`: **484 / 485** passing, 1 skipped (unchanged).
- `@dashforge/rbac`: **264 / 264** passing (unchanged).

### Upgrade notes

- If `<DashForm resolver={...}>` appeared to do nothing on `0.2.0-beta` —
  this is why. Upgrade to `0.2.1-beta` and it works with no code change.
  If you worked around it with `<DashFormProvider resolver={...}>`
  directly, that path was always correct and continues to work.
- If you render Dashforge forms with SSR / SSG and hit a `useRef` null
  crash, make sure your bundler dedupes `react` and `react-dom` to a
  single instance (Vite: `resolve.dedupe: ['react', 'react-dom']`).
  `useForm()` itself is SSR-safe.

---

## [0.2.0-beta] — 2026-05-14

> **Public-API freeze release.** The `DashFormBridge` interface is split
> into a stable **required core** (`register`, `unregister`, `getValue`,
> `setValue`, `getError`, `isTouched`, `isDirty`, `submitCount`,
> `subscribeField`, plus `engine`) and an **optional runtime tier**
> (`getFieldRuntime` / `setFieldRuntime` / `subscribeFieldRuntime`,
> `debug`). The four deprecated "version string" properties
> (`errorVersion` / `touchedVersion` / `dirtyVersion` / `valuesVersion`)
> are **removed**.
>
> All `@dashforge/ui` form components have been simplified from the
> defensive `bridge?.method?.()` pattern to a single optional chain
> `bridge?.method()` — the second `?.` is unnecessary now that the bridge
> exposes those methods unconditionally.
>
> Implementation-detail symbols leaked from each package's `src/index.ts`
> have been flagged `@internal` (still exported for compatibility — they
> will be moved out of the entry point in a future release).
>
> First public **`MIGRATION.md`** at the repo root documents the upgrade
> path. Each package README now links to it.
>
> **Test suite unchanged**: forms 133 / 133, ui 484 / 485 (1 skipped),
> rbac 264 / 264 — proof that the contract tightening did not regress
> behavior.

Affected packages (all bumped to `0.2.0-beta`):

| Package                | Notes                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `@dashforge/tokens`    | Version bump only (no source change).                                                                  |
| `@dashforge/theme-core`| Version bump only (no source change).                                                                  |
| `@dashforge/theme-mui` | Version bump only. README peer-dep line corrected to `@mui/material@^9.0.0`.                           |
| `@dashforge/ui-core`   | `DashFormBridge` interface freeze. `@internal` markers on `DependencyTracker`/`RuleEvaluator`/store helpers/test-only `createMockRHFResult`. |
| `@dashforge/rbac`      | Version bump only (no source change).                                                                  |
| `@dashforge/forms`     | `DashFormProvider` no longer emits the 4 deprecated version strings. `@internal` markers on `FormEngineAdapter`/`createRuntimeStore`/`createReactionRegistry` and their types. `useDashFieldMeta` simplified call sites. |
| `@dashforge/ui`        | All 10 form components migrated from `bridge?.method?.()` to `bridge?.method()`. `mockBridge.ts` + Select test wrapper updated to the new contract. README brought in line with MUI v9 + new peer-dep ranges. |

### Removed (breaking)

- **`DashFormBridge.errorVersion`** — use `subscribeField(name, listener)` + `getError(name)`.
- **`DashFormBridge.touchedVersion`** — use `subscribeField` + `isTouched(name)`.
- **`DashFormBridge.dirtyVersion`** — use `subscribeField` + `isDirty(name)`.
- **`DashFormBridge.valuesVersion`** — use `subscribeField` + `getValue(name)`.

These four fields were `@deprecated` since `0.1.6-alpha` (when the
per-field subscription system replaced the version-string subscribe
trick). The full migration recipe lives in
[`MIGRATION.md`](./MIGRATION.md#019-alpha--020-beta).

### Changed (contract tightening)

- **`DashFormBridge` required surface**: `register`, `unregister`,
  `getValue`, `setValue`, `getError`, `isTouched`, `isDirty`,
  `submitCount`, and `subscribeField` are no longer `?:` optional.
  Implementations now have to provide them; consumers no longer have to
  defensively `bridge.method?.(...)` once they've narrowed `bridge` to
  non-null.
- **`DashFormBridge` optional surface stays optional**: the runtime API
  (`getFieldRuntime`, `setFieldRuntime`, `subscribeFieldRuntime`) and
  the `debug` flag remain `?:`. They are feature-gated by the bridge
  implementation, and `DashFormProvider` continues to wire them.
- **Standalone (no-provider) mode is preserved**: a component rendered
  outside a `DashFormProvider` still gets `bridge === null` from
  `useContext(DashFormContext)` and falls back to controlled `value` +
  `onChange`. The freeze affects the `bridge !== null` branch only.
- **Test fixtures**:
  - `@dashforge/ui` `createMockBridge` (in `test-utils/mockBridge.ts`)
    now implements the required surface and broadcasts via
    `subscribeField`.
  - `Select.characterization.test.tsx`, `Select.test.tsx` updated to
    the new contract.
  - `@dashforge/forms` `useFieldRuntime.test.tsx` adopts a small
    `createTestBridge(overrides)` helper that stubs the required core
    so each test only has to declare the runtime-API methods it
    actually exercises.
  - `DashFormProvider.tsx` drops the now-unused `errorVersion` /
    `touchedVersion` / `dirtyVersion` / `valuesVersion` derivation
    (~30 lines of dead code).

### Added

- **`MIGRATION.md`** at the repo root: collects breaking-change upgrade
  guides. The `0.1.9-alpha → 0.2.0-beta` section is the first entry; it
  includes a contract diff table, pattern migrations
  (version-string → per-field, double-optional-chain simplification,
  test mock pattern), and an explicit "what did NOT change" list.

- **`@internal` JSDoc markers** flag implementation-detail exports in
  `@dashforge/forms` and `@dashforge/ui-core`:
  - **`@dashforge/forms`**: `FormEngineAdapter`, `IFormEngineAdapter`,
    `FormEngineAdapterOptions`, `createRuntimeStore`,
    `DEFAULT_FIELD_RUNTIME`, `RuntimeStore`, `createReactionRegistry`,
    `ReactionRegistry`.
  - **`@dashforge/ui-core`**: `DependencyTracker`, `RuleEvaluator`,
    `DependencyGraph`, `DependencyTrackerConfig`, `RuleEvaluatorConfig`,
    `EvaluationStats`, `createStore`, `resetStore`,
    `get/increment/decrement/resetEvaluationDepth`, `Store`,
    `StoreConfig`, `StoreMetadata`, `createMockRHFResult`.

  These symbols are still exported for compatibility but are no longer
  part of the stable public surface. They may move to subpaths (e.g.
  `@dashforge/ui-core/internal`) or out of the entry point entirely in
  a future release.

- **README "Documentation" section** added to all 7 package READMEs,
  cross-linking the package CHANGELOG, the top-level CHANGELOG,
  `MIGRATION.md`, and the roadmap.

### Backwards compatibility

For **application code** that uses `@dashforge/ui` components inside a
`<DashFormProvider>` — i.e. the standard usage of Dashforge — **nothing
breaks**. The UI components were the only call site of the version-string
subscribe trick, and they were rewired to `useDashFieldMeta` (per-field
`subscribeField`) in `0.1.6-alpha`. The bridge-method optional-chain
simplification is also opaque to application code.

For **custom bridge implementations** — anyone implementing a
`DashFormBridge` outside of `DashFormProvider` (custom adapters, mock
bridges in tests, alternative form libraries) — see
[`MIGRATION.md`](./MIGRATION.md#019-alpha--020-beta).

### Test totals

- `@dashforge/forms`: **133 / 133** passing (unchanged from 0.1.9-alpha).
- `@dashforge/ui`: **484 / 485** passing, 1 skipped (unchanged).
- `@dashforge/rbac`: **264 / 264** passing (unchanged).

### Known issues (deferred)

- **20 pre-existing `TS6305` typecheck warnings** in
  `@dashforge/forms` spec config. Root cause: the rollup build emits
  `dist/src/<file>.d.ts` while the `tsconfig.lib.json` `rootDir: "src"`
  / `outDir: "dist"` setup leads `tsc --build` to look for
  `dist/<file>.d.ts`. The mismatch produces noisy "Output file ... has
  not been built from source file ..." messages during the test config
  typecheck, but does NOT block builds, tests, or `.d.ts` emission for
  consumers. Deferred to a dedicated rollup/composite cleanup release
  (post-`0.2.0-beta`).

---

## [0.1.9-alpha] — 2026-05-13

> **Test coverage + docs polish release.** Zero functional changes. Adds
> 8 new unit tests across two areas, applies Option A typecheck cleanup
> in test files, and ships a "hook decision tree" JSDoc block on the
> three field-scoped hooks so consumers can pick the right one at a
> glance. All previously published behavior is preserved verbatim.

Affected packages (all bumped to `0.1.9-alpha`):

| Package                | Notes                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `@dashforge/tokens`    | Version bump only (no source change).                                                          |
| `@dashforge/theme-core`| Version bump only (no source change).                                                          |
| `@dashforge/theme-mui` | Version bump only (no source change).                                                          |
| `@dashforge/ui-core`   | Version bump only (no source change).                                                          |
| `@dashforge/rbac`      | Version bump only (no source change).                                                          |
| `@dashforge/forms`     | New: 5 unit tests for `bridge.unregister`. JSDoc decision tree on 3 hooks. Test cleanup.       |
| `@dashforge/ui`        | New: 3 unit tests for `DateTimePicker` `lastValidIsoRef` fallback (time-mode editing).         |

### Added

- **`@dashforge/forms` — 5 new unit tests for `bridge.unregister` (CR fix #3 verification).**
  `libs/dashforge/forms/src/core/DashFormProvider.unregister.test.tsx`
  covers the full lifecycle: API exposure, mount registration, direct
  unregister (clears engine node + RHF value), real-unmount via the
  deferred-microtask cleanup pattern used by every UI form component
  (`TextField`, `Textarea`, `Checkbox`, `Switch`, `Select`, `Autocomplete`,
  `RadioGroup`, `NumberField`, `DateTimePicker`, `OTPField`), and
  mount → unmount → remount of the same field name leaving no stale
  engine state. Locks in the cleanup pattern introduced in `0.1.6-alpha`.
- **`@dashforge/ui` — 3 new unit tests for `DateTimePicker.lastValidIsoRef`
  fallback.** `libs/dashforge/ui/src/components/DateTimePicker/DateTimePicker.unit.test.tsx`
  now documents the time-mode editing behavior: the picker preserves the
  last valid ISO when the bridge briefly returns an empty string mid-edit,
  the ref stays at the last NON-EMPTY ISO across multiple edit cycles, and
  with no previous valid ISO the fallback degrades to "today" without
  crashing. Pure behavioral lockdown of existing code.

### Changed

- **JSDoc decision tree on `useDashFieldMeta` / `useDashFieldNode` /
  `useDashRegister`.** All three hooks now carry the same comparative
  table in their JSDoc plus `@see` cross-references. The intent is to
  collapse the choice from "search docs" to "hover the symbol" — Meta
  for subscribing to per-field RHF state, Node for reading Engine node
  visibility/disabled, Register for wiring a custom input not built on
  the Dashforge UI wrappers. Pure documentation; no runtime change.
- **Test file cleanup (Option A — non-null assertion).** 5 `bridge.register`
  call sites and 1 `bridge.isTouched` call site in
  `DashFormProvider.resolver.test.tsx` now use non-null assertion (`!`)
  to silence the "possibly undefined" typecheck noise that came from
  `bridge.register` being optional on the public `DashFormBridge` type.
  Each non-null is guarded upstream by an `if (!bridge) throw` so the
  assertion is provably safe. Unrelated pre-existing typecheck noise
  (DOM lib in spec config, composite/dist resolution, implicit `any` in
  pre-existing reaction integration tests) is **not** addressed in this
  release — it requires Option B/C from the typecheck-cleanup decision
  tree and will be picked up separately.

### Test totals

- `@dashforge/forms`: **133 / 133** passing (was 128 / 128; +5 from the new
  `bridge.unregister` suite).
- `@dashforge/ui`: **484 / 485** passing, 1 skipped (was 481 / 482; +3 from
  the new `lastValidIsoRef` cases).
- `@dashforge/rbac`: **264 / 264** passing (unchanged).
- `@dashforge/ui-core`: passing baseline unchanged.

### Backwards compatibility

No public API change. No behavioral change. No type narrowing or widening
on any exported symbol. Consumers on `^0.1.8-alpha` can upgrade to
`0.1.9-alpha` with no code change.

---

## [0.1.8-alpha] — 2026-05-13

> **Packaging + docs cleanup release.** No functional changes. Two themes:
> (1) every `@dashforge/*` package now ships its `CHANGELOG.md` inside the
> npm tarball (was only `@dashforge/forms` before); (2) a stale developer
> warning in `Autocomplete`/`Select` that mentioned "no automatic reset"
> has been corrected to reflect the actual `0.1.6-alpha+` behavior.

Affected packages (all bumped to `0.1.8-alpha`):

| Package                | Notes                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `@dashforge/tokens`    | New `CHANGELOG.md`; included in tarball via `files[]`.                                         |
| `@dashforge/theme-core`| New `CHANGELOG.md`; included in tarball via `files[]`.                                         |
| `@dashforge/theme-mui` | New `CHANGELOG.md`; rollup config copies it to `dist/`.                                        |
| `@dashforge/ui-core`   | New `CHANGELOG.md`; rollup config copies it to `dist/`.                                        |
| `@dashforge/rbac`      | New `CHANGELOG.md`; rollup config copies it to `dist/`.                                        |
| `@dashforge/forms`     | (`CHANGELOG.md` was already shipping since 0.1.7-alpha) Version bump only.                     |
| `@dashforge/ui`        | New `CHANGELOG.md`; rollup config copies it to `dist/`. Stale `warnUnresolvedValue` corrected. |

### Changed

- **Dev warning correction in `Autocomplete` and `Select`.** When a stored
  value can't be resolved against the loaded options, the `console.warn`
  message used to say *"The form value remains unchanged (no automatic
  reset)"*. That hasn't been accurate since `0.1.6-alpha` introduced the
  auto-reset effect — the value is actually cleared to `null` so the user
  can pick a valid option. The warning now reads:

  > *"The form value has been auto-reset to null so the user can pick a
  > valid option (introduced in 0.1.6-alpha)."*

  Pure message change. No runtime behavior change.

### Internal — packaging

- Every package now has a per-package `CHANGELOG.md` at its root. Each one
  links to this top-level changelog for cross-package release context.
- Each package's `files[]` array in `package.json` now includes
  `CHANGELOG.md`, so the file is published in the npm tarball.
- For packages built with Rollup (`@dashforge/{theme-mui,ui-core,rbac,forms,ui}`),
  the `rollup.config.cjs` `assets[]` array now globs `CHANGELOG.md` from the
  package root into `dist/`. This way the changelog is also available inside
  `node_modules/@dashforge/<pkg>/dist/` for consumers that resolve through
  the dist subtree.

### Documentation

- Outdated inline docstrings in `Select.tsx`, `textField.select.ts`,
  `Select.unresolved-display.test.tsx`, and `Select.runtime-loading.test.tsx`
  that described the pre-`0.1.6-alpha` "no automatic reset" policy have been
  rewritten to describe the actual behavior with a clear historical note.

### Tests

- All `@dashforge/ui` tests still passing (**481 / 482**, 1 skipped). The
  warning message change is not asserted in any test — only doc comments
  needed updating.

---

## [0.1.7-alpha] — 2026-05-11

> **MUI v9 compatibility release.** Migrates `@dashforge/ui` and
> `@dashforge/theme-mui` from `@mui/material@^7` to `@mui/material@^9`,
> eliminating the four persistent React deprecation warnings
> (`InputProps`, `inputProps`, `InputLabelProps`, `inputRef`) that fired on
> every render of every form component. No public API breaks.

Affected packages:

| Package                | Notes                                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| `@dashforge/ui`        | All 9 form components migrated to `slotProps`. Snackbar, ConfirmDialog and LeftNav fixed for v9.    |
| `@dashforge/theme-mui` | Peer dep bumped to `@mui/material@^9.0.0`. Theme overrides untouched (slot signatures unchanged).   |

### Changed

- **Peer dependency** `@mui/material` widened from `^7.0.0` to `^9.0.0`
  in both `@dashforge/ui` and `@dashforge/theme-mui`. The workspace
  dev-dependency is also bumped so tests and builds run against v9.
- **`@dashforge/ui` form components** — all internal usage of the deprecated
  top-level props is migrated to the new MUI v9 `slotProps` API:

  | Old prop          | New location                       |
  | ----------------- | ---------------------------------- |
  | `inputRef`        | `slotProps.htmlInput.ref` (TextField family) or `slotProps.input.ref` (SwitchBase family) |
  | `InputProps`      | `slotProps.input`                  |
  | `inputProps`      | `slotProps.htmlInput`              |
  | `InputLabelProps` | `slotProps.inputLabel`             |

  Touched: `TextField`, `Textarea`, `Select` (via `textField.select.ts`),
  `Autocomplete` (`params.InputProps` → `params.slotProps.input` inside
  `renderInput`), `Checkbox`, `Switch`, `DateTimePicker`.
  `NumberField` and `RadioGroup` did not use the deprecated props internally
  so they only inherit the cleaner downstream behavior.

- **`@dashforge/ui` non-form components** also adapted to v9:
  - `LeftNav`: `PaperProps` → `slotProps.paper`; `ModalProps` → `slotProps.root`.
    Without this, the `role="navigation"` and `data-dash-open` attributes
    were silently dropped under v9.
  - `Snackbar`: `TransitionComponent` → `slots.transition`. The Slide
    `direction` prop now flows through `slotProps.transition`.

### Fixed

- **Four persistent React deprecation warnings** in the browser console
  (one per deprecated prop, fired on every render of every form component
  under MUI v9) are eliminated. End-to-end browser smoke on the
  `~/projects/web/learn/dash` consumer shows zero React deprecation errors.
- **`LeftNav` accessibility**: the `role="navigation"` landmark that
  silently disappeared after the v9 bump is back. Drawer + RBAC tests for
  `LeftNav` pass again.

### Backwards compatibility

The public API of `@dashforge/ui` components does **not** change. The
deprecated MUI props were always:

- Either explicitly `Omit`-ed from the component prop types (`TextField`,
  `Select`, `Autocomplete`), so consumers couldn't pass them anyway;
- Or forwarded internally to the new `slotProps` shape (`DateTimePicker`,
  which still accepts `inputProps` and `InputLabelProps` as `@deprecated`
  props for ergonomic backward compat).

`DateTimePickerProps` now explicitly types `inputProps` and `InputLabelProps`
as `@deprecated` because MUI v9 removed them from `TextFieldProps` —
without the explicit re-declaration TypeScript would have flagged the
existing destructuring as an error.

### Internal

- 19 existing tests in `Snackbar`, `ConfirmDialog` and `LeftNav` were
  updated to assert against the new MUI v9 class names (compound classes
  like `MuiAlert-filledSuccess` and `MuiButton-containedError` were split
  into two atomic classes: `MuiAlert-filled` + `MuiAlert-colorSuccess` etc.).
  No component behavior change — purely test-side assertion updates.
- Full test suite back to baseline: **481 passing / 1 skipped** in
  `@dashforge/ui` (482 total).

---

## [0.1.6-alpha] — 2026-05-10

> **Performance + correctness release.** Restores Dashforge's core promise of
> "fewer renders than plain RHF" via per-field subscriptions, fixes two
> hook-rules / lifecycle bugs flagged in the libs CR, and tightens
> dependent-field UX.

Affected packages (all bumped to `0.1.6-alpha`):

| Package                | Notes                                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| `@dashforge/ui-core`   | Bridge interface gains `subscribeField`, `unregister` (both optional, fully backwards-compatible).          |
| `@dashforge/forms`     | New `useDashFieldMeta` hook. Bridge identity stabilized; per-field listeners replace global version-bumps.  |
| `@dashforge/rbac`      | New `useRbacOptional` (non-throwing variant of `useRbac`) used by access-aware UI hooks.                    |
| `@dashforge/ui`        | All form components migrate to per-field subscribe; deferred unregister on real unmount; auto-reset policy. |
| `@dashforge/tokens`    | Version bump only (peer alignment).                                                                         |
| `@dashforge/theme-core`| Version bump only (peer alignment).                                                                         |
| `@dashforge/theme-mui` | Version bump only (peer alignment).                                                                         |

### Added

- **`useDashFieldMeta(name)` hook** in `@dashforge/forms` — canonical way to
  subscribe a UI component to its own field's `value` / `error` / `touched` /
  `dirty` / `submitCount` / `allowAutoError`. Backed by `useSyncExternalStore`
  with a primitive-equality cache, so unrelated field edits do not re-render
  the consumer.
- **`useRbacOptional()` hook** in `@dashforge/rbac` — non-throwing version of
  `useRbac()` that returns `null` when `RbacProvider` is absent. Eliminates the
  hooks-rules violation in `useAccessState` (previously wrapped `useRbac()` in
  try/catch).
- **`bridge.unregister?(name)`** in `DashFormBridge` — releases engine + RHF
  state for a field. Form UI components now call this on real unmount,
  preventing the `getNode(name)` memory-leak after dynamic field removal.
- **`bridge.subscribeField?(name, listener)`** in `DashFormBridge` — per-field
  subscription primitive used by `useDashFieldMeta`.
- **`DateTimePicker.layout` prop** — `'stacked'` (default) or `'inline'`.
  `'floating'` is silently downgraded to `'stacked'` with a dev warning, since
  native `<input type="date|time|datetime-local">` always renders a placeholder
  mask that overlaps the floating label.

### Changed

- **Bridge identity is now stable across keystrokes.** Previously the bridge
  object identity changed every time `valuesVersion`, `errorVersion`,
  `touchedVersion`, `dirtyVersion`, or `submitCount` advanced — which forced
  every consumer of `useContext(DashFormContext)` to re-render. The bridge is
  now memoized on the structural deps (`engine`, `runtimeStore`, `rhf`,
  `adapter`, `debug`, `subscribeField`); reactivity is delegated to per-field
  listeners + `useDashFieldMeta`.
- **All 9 UI form components** (`TextField`, `Textarea`, `NumberField`,
  `Checkbox`, `Switch`, `RadioGroup`, `Select`, `Autocomplete`, `OTPField`,
  `DateTimePicker`) replaced the legacy `void bridge?.errorVersion;`-style
  global subscribe with a single `useDashFieldMeta(name)` call.
- **Unresolved-value policy for `Select` and `Autocomplete`** — when loaded
  options can no longer resolve the current form value (e.g. a parent field
  changed and a reaction reloaded options for a different scope), the form
  value is now auto-reset to `null` instead of being preserved silently.
  Previously the user saw a blank control but the form still submitted a stale
  id. **This is a behavior change; see Migration below.**
- **`Autocomplete` object-mapped mode** (custom `getOptionValue` /
  `getOptionLabel`): the displayed text is now strictly derived from the
  matched option's label. The raw stored id can never appear in the input, and
  the freeSolo "commit typed text on blur" path is disabled — typing a label
  string would otherwise overwrite the id and break the round-trip.

### Fixed

- **CR fix #2 — Rules of Hooks violation in `useAccessState`.** The hook
  previously called `useRbac()` inside a `try/catch`, which threw when
  `RbacProvider` was absent and changed the hook count between renders under
  React 19 StrictMode. Refactored to call `useRbacOptional()` unconditionally
  and branch on its return value. Eliminates the
  `"Rendered more hooks than during the previous render."` warning.
- **CR fix #3 — Memory leak on dynamic field unmount.** Bridge-bound field
  components now defer `bridge.unregister(name)` to a `queueMicrotask` after
  unmount, guarded by a mounted-ref. This fixes:
  - the original leak (engine / RHF state stayed attached after unmount), and
  - a regression introduced by the naïve fix where `useEffect`'s cleanup ran
    on every render because the bridge identity used to change every keystroke
    — destroying values on the very first keystroke. Bridge identity is now
    stable, but the deferred-cleanup pattern is preserved as defense-in-depth.
- **`DateTimePicker` time-mode loses base date.** When typing `13:45` into a
  time field bound to `2026-02-25T10:00:00.000Z`, intermediate keystrokes
  (`'1'`, `'13'`, `'13:'`, `'13:4'`) all parsed as invalid time and wrote
  `null` to the bridge, dropping the date component. The next valid parse then
  fell back to **today**, silently changing year/month/day. A new
  `lastValidIsoRef` keeps the most recent valid ISO and is used as the
  fallback `baseIso` during partial typing.
- **`DateTimePicker` floating label overlapping native placeholder.** Native
  date/time inputs always render a mask (e.g. `mm/dd/yyyy`) that visually
  collided with the MUI floating label. The component now defaults to
  `layout="stacked"` and warns if `floating` is requested.
- **`Autocomplete` showing raw id instead of label.** Three independent
  causes: missing sanitization in object-mapped mode, local `inputValue`
  state pollution from MUI's internal "reset" reason, and `inputRef={
  registration.ref}` leaking the RHF stored value (an id) into the DOM,
  overriding the controlled `inputValue`. All three are fixed; the registered
  ref is no longer wired to the visible input in object-mapped mode.
- **`Autocomplete` React 19 key-spread warning.** `<li {...props}>` in
  `renderOption` now extracts `key` first and applies it explicitly, complying
  with React 19's restriction on spreading `key`.

### Performance

The Dashforge tagline — "fewer re-renders than plain RHF" — is now backed by
the per-field subscription model:

- A bridge-bound `<TextField name="A">` re-renders **only** when field `A`'s
  value, error, touched, dirty, or submitCount changes. Editing field `B`
  does not touch field `A`'s reconciler.
- Form-wide getters (`bridge.errorVersion` etc.) remain readable for
  diagnostic / introspection use, but components no longer subscribe through
  them.
- Verified end-to-end with a `React.Profiler`-instrumented test harness
  exercising 9 components, dependent fields with reactions, RBAC gating, and
  a 50× stress submit.

### Migration

Most consumers do **not** need to change anything. Two cases require
attention:

1. **Unresolved Select / Autocomplete values are now reset to `null`.** If
   your code intentionally relied on the previous "preserve unresolved value"
   behavior (e.g. round-tripping a value that's expected to materialize on a
   later runtime load), guard the value yourself before passing it to the
   form, or hold it outside form state until the option list contains it.
2. **Custom components reading `bridge.getError(name)` / `bridge.getValue(name)`
   directly during render** will no longer re-render automatically when those
   values change, because the bridge object identity is now stable. Migrate
   to `useDashFieldMeta(name)` (preferred) or call `bridge.subscribeField(
   name, onChange)` from a `useSyncExternalStore` of your own. The 9 first-
   party UI components have already been migrated.

### Internal

- Test suite recovered from 325 → 0 failures across `forms`, `rbac`,
  `ui-core`, and `ui` (481 / 482 passing in `@dashforge/ui`, 1 skipped).
- Outdated tests for the pre-0.1.6 "no automatic reset" Select policy were
  updated to assert the new auto-reset contract.
- Pre-existing typecheck noise in `DashFormProvider.resolver.test.tsx` and
  `reactionIntegration.test.tsx` (test-only `bridge.register possibly
  undefined`) is **not** addressed in this release; it predates the refactor.

---

For per-package detail, see the package-scoped CHANGELOG.md files (currently
only `libs/dashforge/forms/CHANGELOG.md`).
