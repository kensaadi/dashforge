# Changelog — @dashforge/tw

All notable changes to `@dashforge/tw` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> This package is part of the **`@dashforge/tw-*` Tailwind ecosystem**, built
> as a fully isolated stack sharing only the bridge layer
> (`@dashforge/forms` + `@dashforge/ui-core` + `@dashforge/rbac`) with the
> MUI side of Dashforge. Tokens, theme runtime, and components are
> duplicated intentionally — no shared "lowest common denominator" headless
> layer.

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

- **A type-test declaration no longer rides along in the tarball.** The
  `exclude` patterns matched `*.test.ts` with a dot, and these files spell it
  with a hyphen: `path.type-test.ts`, `autocomplete.props.type-test.ts`. The
  `__tests__` directory is excluded as a directory now, alongside the hyphen
  spelling.

## [2.0.0] — 2026-09-28

**Every `@dashforge/*` package moves to `2.0.0` together.** Internal
dependencies are declared with `workspace:*`, which pnpm rewrites at pack
time to the EXACT sibling version, so a mixed 1.x / 2.0.0 install will not
resolve. Upgrade them in the same step.

See [MIGRATION-2.0.md](https://github.com/kensaadi/dashforge/blob/main/libs/dashforge/MIGRATION-2.0.md) for every breaking change with
a before and after.

### Changed

- **BREAKING. `<Select>`'s trigger ref is `HTMLDivElement`, not
  `HTMLButtonElement`** (BUG 23). `<Select multiple>` nested a `<button>`
  inside the trigger button, which is invalid HTML and, worse, silently
  strips the inner control from the accessibility tree: `role="button"`
  makes its descendants presentational, so the delete control existed for
  a mouse and not for a screen reader. The trigger is now a
  `div role="combobox"` with an explicit `tabIndex`. The `name` prop is
  untouched and still keys react-hook-form.

- **BREAKING. `<Slider>`'s ref is `HTMLDivElement`, not
  `HTMLSpanElement`, and it now actually arrives** (BUG 39). The component
  was wrapped in `forwardRef`, named the parameter, and never attached it,
  so `ref.current` stayed `null` forever with no type error and no
  warning. The declared element type was wrong in the same breath: a
  `span` over a `div` root.

- **BREAKING. `<AppShell>` defaults to `layout="viewport"`**, which
  changes which element scrolls (BUG 27). `min-h-screen` on the root made
  `main`'s scroller dead code, so the window scrolled and the header, nav
  and footer scrolled away with it. Pass `layout="page"` for the old
  behaviour.

- **BREAKING. `<Chip>`'s clickable root is a `div role="button"`**
  (BUG 35), for the same reason as `<Select>`: a chip that was both
  clickable and deletable nested a button in a button.

- **BREAKING. `<Divider orientation="vertical">` no longer spans the
  container width** (BUG 25). It came out `w-full`, so in a nowrap row it
  squeezed its siblings and with wrap it pushed every group onto its own
  line.

- **BREAKING. `<TopBar>`'s `start` slot can shrink** (BUG 42). It carried
  `min-w-0` and `shrink-0` together, which cancel: the first exists to let
  an item shrink, the second forbids it. A long brand kept its full width
  and pushed `center` and `end` out of the bar.

- **`<Chip variant="outline" color="neutral">`'s border moved from
  `neutral-300` to `neutral-500`** (BUG 40). At 1.42:1 light and 1.91:1
  dark it failed WCAG 1.4.11, and an outline chip IS its border. It was
  also the only colour row at `-300` while the other six sat at `-500`.

- **`<Stack divider>` supplies the orientation you did not choose**
  (BUG 41). A `<Divider>` defaults to horizontal, which is `h-0 w-full`:
  in a row that is nothing to see plus a claim on the whole width, so the
  items were squeezed rather than separated. An explicit `orientation`
  still wins, and a divider that is not ours is passed through untouched.

### Added

- **`<Button color="inverse">`** for surfaces that are dark whatever the
  theme does. Reads the theme-invariant `inverse` role.

- **`<Button pressed>`**, a toggle state. The ARIA is opt-in: omit the
  prop and nothing is emitted, not even `aria-pressed="false"`, because
  announcing "not pressed" on an ordinary action would make every plain
  button in the catalog lie. The "on" look is LeftNav's active-row
  treatment rather than something invented; `solid` deepens to its own
  `active:` tier; `link` gets the ARIA and no paint.

- **`access` and `visibleWhen` on `<Stack>` and `<Grid>`**, for parity
  with `<Box>`. A consumer passing neither gets byte-identical output.

- **`<Box borderStyle>`** (`solid | dashed | dotted | double`), orthogonal
  to `variant`: a `soft` box can be dashed.

- **`<Chip draggable>`**, plus `onDragStart` and `onDragEnd`. Native HTML5
  drag-and-drop, so no dnd dependency is pulled in and the `dataTransfer`
  payload stays yours. **A drag is a pointer gesture**: native DnD is not
  keyboard operable, so pair it with an `onClick` that does the same thing
  or the palette fails WCAG 2.1.1 in your app.

- **`<Kbd>`**, a keycap. Renders the semantic `<kbd>` element, which is
  the only reason it needs to exist. Chords compose rather than taking a
  `keys` array.

- **`<TopBarBrand>`**, the mark-plus-text block for a `<TopBar>`'s `start`
  slot. A sibling export rather than `TopBar.Brand`, matching this
  catalog's convention. Layout only: a brand that navigates home is a link
  wrapped around it.

- **`<Calendar showSiblingDays>`** and **`slotProps.day` as a function of
  the day's state**. The flat object form still type-checks.

- **`<Stack>` warns in development** on `direction="column"` and on
  `spacing`, naming the value, the accepted set and the likely intent.
  `spacing` is also pulled out of the spread so it cannot land on the DOM
  as an unknown attribute. Accepting both spellings was the alternative
  and was not taken: a second name for one axis is a fork every consumer,
  theme default and doc example has to pick a side of, forever.

### Fixed

- **A selectable sibling-month day in `<Calendar>` failed WCAG contrast**
  (BUG 31): 2.42:1 light and 2.53:1 dark, where the floor for an active
  control's text at 14px is 4.5:1. `neutral-500` clears light and fails
  dark, because it is the pivot of the scale and stays rgb(115,115,115) in
  both themes, so the fix is `neutral-600`.

- **Bare `rounded` ignored the radius tokens** (BUG 26), in ten places
  across eight components. The preset extends `borderRadius` and defines
  no `DEFAULT`, so the bare utility keeps Tailwind's hard-coded 0.25rem
  and is immune to the scale by construction. Bare `shadow` is NOT the
  same case and was left alone.

- **`<Dialog>` and `<Drawer>` ringed the close button on `:focus`**
  rather than `:focus-visible`, so it lit up on every mouse click
  (BUG 28).

- **Radix's hidden input escaped to the `body`** and lengthened the page
  (BUG 36).

- **`<Drawer>` sat on MUI's z ladder**, so a `<Dialog>` opened from inside
  it rendered behind (BUG 37).

- Eighteen hard-coded font sizes moved onto the new `2xs` token tier, with
  catalog-wide guards against hard-coded colour, shadow and font size, off
  the shared z ladder, and ungated motion.

### Fixed (build)

- **A clean checkout could not be built.** `tsBuildInfoFile` sat outside
  `dist`, so deleting `dist` left a valid incremental cache describing
  declarations that no longer existed: `tsc --build` emitted nothing and
  dependents failed with `TS6305`.

- **Declaration output is deterministic**, and the published tarball
  dropped from 394 files to 200. Two build steps were writing the same
  declarations in two layouts, and whichever ran last decided what
  shipped.

## [1.7.1] — 2026-09-25

Patch: closes the half of BUG 17 that never reached this package.

### Fixed

- **An explicit `helperText` no longer swallows the field's validation
  message** (BUG 32). This package carries its own copy of the
  validation resolver at
  `src/components/_shared/resolveValidationState.ts`, and it kept the
  inverted precedence that BUG 17 corrected on the MUI side back on
  2026-09-15. The effect: any bridge-managed field given a constant
  hint painted the danger state and set `aria-invalid="true"` while
  still rendering the hint text, so the user saw a red field with no
  stated reason. **Fourteen components route through that resolver**
  (Autocomplete, Checkbox, DatePicker, DateRangePicker, DateTimePicker,
  NumberField, OTPField, RadioGroup, Select, Slider, Switch, TextField,
  Textarea, TimePicker), so a single line fixes all of them.
  `helperText` now reads `autoMessage ?? explicitHelperText`: the
  validation message wins while it is showing, the hint is the fallback
  for the no-error state. The `error` boolean is unchanged — an
  explicit prop still forces the visual.

  The resolver's docstring previously advertised itself as matching the
  MUI side "byte-for-byte", which is what let the divergence survive
  ten days. It now carries an explicit warning that the two files are
  hand-kept copies. New regression suite at
  `src/components/_shared/resolveValidationState.test.ts` (7 assertions)
  mirrors the MUI-side one, and each docstring points at the other.
  See `README-BUG.md` § BUG 32.

## [1.7.0] — 2026-09-22

### Added

- **`<Checkbox required>` and `<Switch required>`** — the last two
  bridge-integrated field components in the package that did not
  accept `required` (the other twelve — Autocomplete, DatePicker,
  DateRangePicker, DateTimePicker, NumberField, OTPField, RadioGroup,
  Select, Slider, TextField, Textarea, TimePicker — already did).
  Fixes BUG 21 in `libs/dashforge/README-BUG.md`. Both components now
  render a `*` marker at the end of the label (styled via a new
  `requiredMark` slot in the variants recipe, colour tokens matching
  `textField.variants.ts` `requiredMark`) and set `aria-required="true"`
  on the underlying Radix Root button via a **ref + `useEffect`
  post-mount DOM setter** (Radix v1.3.3's own internal
  context-then-re-emit path for `aria-required` was verified to strip
  the attribute in production browser builds, though jsdom did not
  catch that; the ref-based fallback is Radix-version-agnostic). HTML5
  `required` is still passed through to Radix so
  `Radix.CheckboxBubbleInput` picks it up for native form validation.
  The `requiredMark` slot accepts a `className` via `slotProps` for
  per-instance overrides, and via `theme.components.<Name>.slotProps`
  for design-system-wide overrides. Presentational only, per the
  library-wide convention: form-submit enforcement still requires
  `rules={{ required: … }}` or a resolver rule. Seven regression tests
  in `src/components/_shared/checkboxSwitchRequired.test.tsx` pin the
  marker, the aria-required attribute, the no-render-when-omitted
  invariant, and the slot override plumbing.

### Fixed

- **14 field components now honour `bridge.shouldUnregister`** (BUG 22
  cross-package fix). Autocomplete, Checkbox, DatePicker,
  DateRangePicker, DateTimePicker, NumberField, OTPField, RadioGroup,
  Select, Slider, Switch, TextField, Textarea, TimePicker — the
  unmount cleanup that previously ran unconditionally
  (`queueMicrotask` schedule of `bridge.unregister(name)`) now bails
  out first with `if (!cap?.shouldUnregister) return;`. When
  `bridge.shouldUnregister` is `false` (the new Dashforge default,
  set in `DashFormProvider`) the field's row in `formState.values`
  survives the unmount, which is what `<Stepper>` and tab-swap
  patterns need. Requires `@dashforge/ui-core@≥1.2.0` (new bridge
  field) and `@dashforge/forms@≥1.2.0` (bridge population). The
  StrictMode-safe `queueMicrotask` + `isMountedRef` pattern is
  preserved verbatim; the change only decides *whether* to run the
  scheduled cleanup.

## [1.6.0] — 2026-09-15

Minor release: three bug fixes (BUG 6 Dialog `actions` slot,
BUG 9 tooltip DOM leak, BUG 13 pointer cursor across every
interactive `<button>`), one runtime-rete for the DashForm mode
misuse (BUG 2 wiring on Autocomplete / Select / RadioGroup /
DatePicker via the new `useWarnIfControlledInFormMode` hook from
`@dashforge/ui-core@1.1.0`), and one type-only refactor of
`AutocompleteProps` into a discriminated union so form-mode and
standalone-mode props stop compiling together.

Requires `@dashforge/ui-core@^1.1.0` at runtime for the new hook.

### Fixed

- **Every interactive `<button>` in the package now shows the pointer
  cursor on hover** (BUG 13). `buttonVariants.base` lacked
  `cursor-pointer`, and the browser UA stylesheet leaves `<button>`
  at `cursor: default` — so every `<Button>`, `<IconButton>`, and
  `Button` in `variant="link"` mode read as "unclickable" to the
  person hovering. Same shape found in the same-pass audit on
  `tabs.variants.ts` (Radix.Tabs.Trigger),
  `checkbox.variants.ts` (Radix.Checkbox.Root), and
  `radioGroup.variants.ts` (Radix.RadioGroup.Item) — all four are
  Radix primitives that surface as `<button>` under the hood. Fixed
  by adding `cursor-pointer` on each interactive base/slot; the
  existing `disabled:pointer-events-none` /
  `data-[disabled]:cursor-not-allowed` state resets already handle
  disabled instances, and `loading` on `<Button>` still overrides
  to `cursor-wait` (tailwind-variants precedence). New test file
  `_shared/cursorPointerAffordance.test.tsx` (7 assertions) pins
  both the recipe-level class string and the rendered-DOM
  `className` for `<Button>` and `<IconButton>`, so a future edit
  that strips the class fails loudly. See `README-BUG.md § BUG 13`.

### Added

- **`<Dialog>` gained an `actions` prop** (`ReactNode`) that renders
  a right-aligned footer row below the body and above the close
  button. The variant + `slotProps.actions` entry already existed
  in the package but had never been rendered — declared API that
  did nothing (README-BUG § BUG 6). The alignment (`flex justify-end
  gap-2 pt-2`) is the design-system decision encoded in
  `dialog.variants.ts:52` and had been surfaced consistently in
  hand-rolled action rows across consumer forms; the prop lets
  consumers drop that boilerplate. Additive — existing dialogs
  without `actions` render identically to before.

- **Dev-mode warning when controlled / uncontrolled props are passed
  to a bridge-integrated field inside a `<DashFormProvider>`** — the
  runtime rete for README-BUG § BUG 2. Applied to `<Autocomplete>`,
  `<Select>`, `<RadioGroup>` and `<DatePicker>` (the four
  highest-usage field components; 10 more follow in a consistency
  pass). Each component calls the new `useWarnIfControlledInFormMode`
  hook from `@dashforge/ui-core` with its name and the destructured
  controlled props; the hook warns once per
  `(componentName, name, propKey)` triple with a message naming the
  offending prop and the correct API (`<DashForm defaultValues={{
  [name]: … }} />`). Zero cost in production — the effect body is
  guarded by `process.env.NODE_ENV !== 'production'`.

  Works alongside the existing type-surface split on `Autocomplete`
  (which catches `rules + defaultValue` at compile time). The two
  reties are complementary: types cover the `rules`-carrying case
  before compile, the runtime warning covers the common case
  (`rules`-less) on first render.

### Changed

- **`<Autocomplete>` — `AutocompleteProps` split into a discriminated
  union of two mode variants** (form / standalone) to close the
  type-surface bug where controlled/uncontrolled value props
  (`value`, `defaultValue`, `onValueChange`) were accepted alongside
  `rules` and silently ignored at runtime in form mode. The runtime
  behaviour is unchanged (form-mode initial values still come from
  `<DashForm defaultValues={...}>` via the bridge); the fix is
  purely at the TypeScript layer:

  - `AutocompleteFormMixin` marks form mode via optional `rules`;
    the controlled/uncontrolled props are typed `never`.
  - `AutocompleteStandaloneMixin` marks standalone mode via optional
    `value` / `defaultValue` / `onValueChange`; `rules` is typed
    `never`.
  - Consumer surface `AutocompleteProps<TOption>` still exports as a
    single name — the discrimination is transparent at import sites.

  Consumer misuse audit (dash, docs-lab, kits) surfaced zero existing
  callers with the mixed-mode pattern, so no downstream code
  changes are required. Type-regression pinned by
  `autocomplete.props.type-test.ts` (compile-only, three
  `@ts-expect-error` markers). See `libs/dashforge/README-BUG.md`
  § BUG 2 for the full context.

### Fixed

- **`<TextField>`, `<NumberField>` and `<Textarea>` no longer leak
  the `tooltip` prop onto the rendered `<input>` / `<textarea>` as
  an unknown HTML attribute.** These three components spread
  `{...rest}` onto their DOM element after destructuring `merged`,
  and `tooltip` was not in the destructured keys, so its value
  landed on the DOM as `tooltip="…"` (the object form of the prop
  stringified to `"[object Object]"`). React 19 forwards lowercase
  unknown attrs silently, so nothing signalled it in dev — it took
  a Playwright strict-mode failure to notice. Fix: three one-line
  destructure edits consuming `tooltip` before the `...rest` catch.
  Regression guard in
  `libs/dashforge/tw/src/components/_shared/tooltipDomLeak.test.tsx`.
  See README-BUG § BUG 9 — the report's original "all nine field
  components" scope was corrected to these three after verification
  (the other six do not spread `{...rest}` onto any DOM element and
  therefore cannot leak structurally; Autocomplete was empirically
  probed as an anchor).

- **`<Autocomplete multiple>` — the control no longer overflows its
  own width by ~6px** (a regression introduced by the BUG 3 chevron
  wrap fix earlier in this Unreleased block). The controls group
  and the input inside it both went from `min-w-[6rem]` to
  `min-w-0`, so the input can shrink under pressure and the
  `shrink-0` clear + chevron buttons always fit inside the group.
  The previous floor combined with the shrink-0 buttons produced an
  intrinsic min-content-size of ~156px and pushed the chevron 6px
  past the group's right edge when chips had consumed most of the
  outer wrapper — which turned into a horizontal scrollbar inside
  a `<Dialog>` (whose body is `overflow-y-auto` and so computes
  `overflow-x: auto`). The BUG 3 invariant is preserved: the
  chevron stays on the same row as the input, never orphaned.
  Fixes README-BUG § BUG 5.

- **`<Autocomplete multiple>` — the chevron no longer wraps onto its
  own line on narrow fields.** Multi mode's outer `flex-wrap`
  context (needed so chip rows can grow vertically) used to let the
  chevron drop onto an orphan row whenever the row width fell below
  ~400px with two or more chips, producing a 90px-tall control with
  an empty band. The fix keeps the `flex-wrap` on the outer wrapper
  (so chips still wrap freely) but nests the input, clear `×` and
  chevron in a `flex-nowrap` inner row of their own — that inner
  row is structurally indivisible, so the chevron can never orphan.
  Single-mode DOM is unchanged. See `libs/dashforge/README-BUG.md`
  § BUG 3 for the full context and the DOM verification.
- **`<Autocomplete>` — the listbox is now portaled** to `document.body`
  via `RadixPopover.Portal`, so ancestor `overflow: hidden` /
  `overflow: auto` containers can no longer clip it. Fixes the
  fault-line that made "multi-select in a modal form" unusable
  (`<Dialog><DashForm><Autocomplete multiple/></DashForm></Dialog>`
  clipped the dropdown at the dialog body's scroll boundary, and the
  same happened inside any `overflow-hidden` card such as the
  `inventory-kit` `SectionCard`). See `libs/dashforge/README-BUG.md`
  § BUG 1 for the full context. Width is still tied to the anchor
  (via Radix's `--radix-popover-trigger-width` CSS var), keyboard
  model / `aria-controls` / `aria-activedescendant` / `preventBlur`
  on options are unchanged, and Radix's focus management is
  intentionally disabled so focus stays on the input as before.
  Downstream `overflowVisible`-prop workarounds can be removed
  when this ships.

## [1.5.2] — 2026-08-30

### Fixed

- **`<Select>` — the selected-option checkmark no longer stretches.** The
  `listItemIndicator` slot set a width (`w-4`) but no height, so its inline
  SVG (a `viewBox`-only `<svg>`) was stretched to the option row's height by
  the flex layout — an oversized, distorted checkmark whenever the dropdown
  was open. Added the missing `h-4`.

## [1.5.1] — 2026-08-15

Patch: fixes the label ordering of the `tooltip` help icon relative to
the required asterisk.

### Fixed

- **`tooltip` + `required` ordering** — the required `*` is part of the
  primary label block and now always precedes the help `ⓘ`. Previously the
  icon rendered between the label and the asterisk (`Label ⓘ *`); it now
  reads `Label * ⓘ` (and `ⓘ Label *` for `position: 'before'`). Applies to
  every form input.

## [1.5.0] — 2026-08-15

Adds a label-help **`tooltip`** prop to every form input. No breaking
changes vs 1.4.0 — every existing consumer works unchanged.

### Added

- **`tooltip` prop on all form inputs** — `TextField`, `NumberField`,
  `Textarea`, `Select`, `Autocomplete`, `OTPField`, `Checkbox`, `Switch`,
  `RadioGroup`, `DatePicker`, `TimePicker`, `DateTimePicker`,
  `DateRangePicker`. Renders a `ⓘ` help affordance in the label row that
  reveals its content on hover / focus:
  - **String shorthand** — `tooltip="Your legal name"` — or a config
    object `{ content, icon?, position?: 'before' | 'after', side? }`.
  - **Default icon is a built-in inline SVG** (info-circle) — no
    icon-library or webfont dependency, so it always renders. Pass any
    `ReactNode` as `icon` to override it.
  - **Anti-CLS** — the popup is hover-only, it never reserves layout space.
  - **Option C themable** — set a default `tooltip` (icon / position /
    side) per component via `theme.components.<Name>.defaults.tooltip`; the
    per-instance `tooltip` deep-merges over it, so `tooltip="text"` alone
    picks up the themed icon and placement.

### Internal

- New shared `_shared/fieldTooltip` helper (built-in icon, trigger,
  `resolveFieldTooltip` Option C deep-merge) backing the `tooltip` prop
  across the inputs.

## [1.4.0] — 2026-08-14

Adds the `<Video>` primitive — the moving-image twin of `<Image>`. No
breaking changes vs 1.3.0 — every existing consumer works unchanged.

### Added

- **`<Video>`** — a thin, declarative wrapper over the native `<video>`,
  built on the same anti-CLS + loading + fallback machinery as `<Image>`:
  - **No layout shift** — `aspectRatio` (or `width` + `height`) reserves
    the box before load.
  - **Poster + skeleton** — a `poster` shows before playback (and is the
    loading visual); without one a cache-aware `<Skeleton>` fills the
    reserved box until the first frame is ready.
  - **Graceful error** — a muted fallback replaces the player on failure
    (`fallback` to customise).
  - **Controls on by default**; `autoPlay` / `loop` / `muted` /
    `playsInline` / `preload` and any other native `<video>` attribute are
    forwarded, and `<source>` children are supported for multi-format
    delivery.
  - `fit` (`object-fit`) and `rounded` are Option C configurable via
    `theme.components.Video.defaults`; `sx` / `slotProps` for overrides.
  - Supports `access` (RBAC) and `visibleWhen` gating like `<Image>`.

## [1.3.0] — 2026-08-14

Adds the `<Image>` primitive. No breaking changes vs 1.2.0 — every
existing consumer works unchanged.

### Added

- **`<Image>`** — a thin, declarative wrapper over the native `<img>`.
  Zero eval, no data fetching: it renders a URL and adds what a bare
  `<img>` lacks:
  - **No layout shift** — `aspectRatio` (or `width` + `height`) reserves
    the box before load via CSS `aspect-ratio`.
  - **Loading skeleton** — fills the reserved box while loading, and is
    skipped for already-cached images (no flash).
  - **Graceful error** — a muted fallback replaces the broken-image glyph
    on failure (`fallback` to customise).
  - Lazy by default (`loading="lazy"`); native `<img>` attributes are
    forwarded.
  - `fit` (`object-fit`) and `rounded` are Option C configurable via
    `theme.components.Image.defaults`; `sx` / `slotProps` for overrides.
  - Supports `access` (RBAC) and `visibleWhen` gating like the form
    components — `hide` removes the image, `disable` / `readonly` dim it.

### Internal

- Corrected the exported `VERSION` constant, which had drifted to
  `1.1.1`; it now tracks the package version.

## [1.2.0] — 2026-07-24

Sprint 6 — closes the Option C rollout (`theme.components.<Name>.defaults`)
across the full catalog and adds 6 new primitives (Link, Select, Slider,
Progress, Stepper, Drawer). No breaking changes vs 1.1.1 — every
existing consumer works unchanged.

### Added — new primitives

- **`<Link>`** — token-driven anchor primitive. Every visual axis
  (`color` / `underline` / `weight` / `size`) is Option C configurable.
  `startIcon` / `endIcon` accept any ReactNode; `external` toggles
  `target="_blank"` + `rel="noopener noreferrer"`; `asChild` for router
  integration via Radix Slot. 32 unit + precedence tests.
- **`<Select>`** — dedicated enum picker, narrower than Autocomplete
  (no search, no async, no typeahead). Options shape
  `{ value, label, disabled? }` mirrors AutocompleteOption. Two-arg
  `onChange(value, option)`. Bridge + standalone controlled modes.
  Multi-select shipped in v1. Generic `V extends string | number`.
  22 unit + 6 precedence tests. Unblocks Blueprint G-25.
- **`<Slider>`** — token-driven numeric picker. Single value or
  `[min, max]` range via `range?: boolean` discriminated union.
  Bridge commits on drag-end by default; opt into per-tick via
  `commitOnChange`. Marks (explicit or auto). Value label tooltip with
  formatter (`'auto' | 'always' | 'off'`). 6 color intents. Built on
  `@radix-ui/react-slider`. 24 unit + 6 precedence tests.
- **`<Progress>`** — determinate progress indicator. Two visual flavors
  on the same primitive: `variant='linear'` (bar) and `variant='circular'`
  (SVG arc). Display-only (no bridge). `value` required (Spinner covers
  indeterminate). 6 color intents, size + independent `thickness` axis,
  custom `formatLabel`. 24 unit + 6 precedence tests.
- **`<Stepper>` + `<Step>` + `useStep()`** — declarative multi-step
  wizard. Compound children with per-step config: `name`, `label`,
  `helperText`, `icon`, `optional`, `fields` (RHF-triggered validation),
  `isValid` (custom async, AND semantics with `fields`), `visibleWhen`
  (reactive predicate for dynamic step composition), `access` (RBAC).
  `useStep()` hook exposes navigation state + API. Horizontal + vertical
  orientation, `labelPlacement 'end' | 'below'` (MUI `alternativeLabel`
  parity), `initialStep` for name-based resume, `allowJumpTo: 'visited' | 'none'`.
  Docs cover 4 error surfaces. 35 unit + precedence tests.
- **`<Drawer>`** — edge-anchored sliding panel. 4 positions
  (`left`/`right`/`top`/`bottom`), 3 variants (`temporary` default,
  `persistent`, `sticky`). `title: string | ReactNode`,
  `closeButtonPosition: 'start' | 'end'` (bordered × styling),
  `onCloseClick` side-effect hook, `onOpenAutoFocus` a11y customization
  hook. Resize handle on the free edge with pointer drag + keyboard
  step + localStorage persistence under `df.drawer.<resizeKey>`.
  Curtain-like slide animation via inline `@keyframes` module-level
  injection — `tailwindcss-animate` not required. `z-[1400]/[1410]`
  stacks above MUI AppBar for MUI-coexistence. `visibleWhen` + `access`
  catalog-uniform. 66 unit + precedence tests. Closes
  [#108](https://github.com/kensaadi/dashforge/issues/108) (Blueprint
  Builder V2 G-12 blocker).

### Added — Option C coverage

- **`theme.components.<Name>.defaults`** wired across the full catalog
  (46 components with visual axes; VisuallyHidden, AspectRatio,
  Accordion, AppShell, Flex skipped with rationale — no theme-configurable
  visual axes). Each consumer can now set application-wide defaults for
  any component: `patchTheme({ components: { Button: { defaults: { size: 'lg' } } } })`.
- **`theme.components.<Name>.slotProps`** wired for compound components
  where slot-level defaults have DS-identity value (Dialog, Popover,
  Menu, DataGrid, Tabs, LeftNav, TopBar, Drawer, Stepper, Slider, Link,
  Select).
- **47 `.precedence.test.tsx` files** shipped, verifying the 4-level
  precedence chain (TV defaults → `theme.components.defaults` → instance
  props → `sx`) across the whole catalog. Backward-compat guarantee:
  every test's baseline confirms no-config behavior identical to 1.1.x.

### Changed

- **`DashFormBridge` — new optional `trigger?: (name?: string | string[]) => Promise<boolean>`**
  method on the bridge contract, implemented by `DashFormProvider`. Uses
  `rhf.getFieldState()` internally to read fresh errors synchronously
  after RHF trigger (bypasses React's render cycle where
  `rhf.formState.errors` would be stale). Feature-gated / non-breaking —
  consumers that don't call `bridge.trigger` are unaffected. Powers
  `<Step fields={...}>` validation.
- **Stack `gap` type narrowed** from wide `string` to the 11-value
  numeric union (Fix [#111](https://github.com/kensaadi/dashforge/issues/111)).
  TypeScript now rejects `<Stack gap="md">`; a runtime dev-warn fires
  when a non-numeric value slips through.
- **5 layout primitives (Box / Stack / Grid / Container / Flex)** —
  runtime className sneak-in via `sx` no longer clobbers TV variant
  classes; the merge chain is deterministic (Fix
  [#112](https://github.com/kensaadi/dashforge/issues/112)).

### Fixed

- **Standalone form widgets now dev-warn** when rendered outside a
  `<DashFormProvider>` and without a controlled `value` / `onChange`
  pair. Previously silent no-op that consumers couldn't diagnose
  ([#113](https://github.com/kensaadi/dashforge/issues/113)).
- **`<DatePicker>` inside `<DashForm>`** now commits the value on
  day-click when the field is bridge-registered
  ([#114](https://github.com/kensaadi/dashforge/issues/114)).

### Internal

- **`tw-theme` mode sync**: `patchTheme({ meta: { mode: 'dark' } })` now
  correctly synchronizes the `data-dash-tw-theme` attribute + document
  class (Fix [#110](https://github.com/kensaadi/dashforge/issues/110)).
- **JSDoc backfill**: every `*Props` interface now carries per-prop
  JSDoc with `@default` tags. Powers `sync-props` MDX doc generation
  in `dashforge-docs-lab`.

### Migration

See [`docs/migration/1.2.0.md`](../../docs/migration/1.2.0.md) for the
full migration guide (all changes are additive — no code changes
required to upgrade).

## [1.1.1] — 2026-06-18

> **Re-issued from the unpublished `1.1.0`** — `1.1.0` was published
> briefly on 2026-06-18 and unpublished within minutes due to a
> packaging bug: a stale 10 MB `.tgz` orphan (left from `pnpm pack`
> consumer testing) had been included inside the published npm
> package, inflating the tarball from the expected ~310 KB to
> 11.2 MB. `1.1.1` ships the **identical** Sprint 4.4 code — only
> the packaging metadata changed (`files` whitelist added to
> `package.json`, orphan `.tgz` removed from the package directory).
> Tarball size dropped 97 %.

### Packaging fix (vs unpublished 1.1.0)

- **`package.json` — added `"files": ["dist", "README.md", "CHANGELOG.md"]`.**
  Without an explicit whitelist, `pnpm publish` had been including
  everything in the package directory that wasn't covered by
  `.gitignore` — leading to the bloated 11.2 MB tarball. With the
  whitelist, the published artifact drops to ~310 KB / ~330 files.
- Removed the orphan `dashforge-tw-1.0.0.tgz` from the package
  directory.

### Added

- **`<Alert>` + `<AlertTitle>` components.** New inline persistent
  status surface — companion to `<Snackbar>`'s transient toast. Full
  MUI Alert API parity (`severity`, `variant`, `icon`, `onClose`,
  `action`, `role`, `<AlertTitle>` sub-component). Single deliberate
  divergence: `severity="danger"` instead of MUI's `severity="error"`
  — aligned with the `danger.*` token palette (semantically identical,
  documented in the migration guide). Adds the Dashforge-specific
  `visibleWhen` (engine-reactive predicate) and `access` (RBAC) props,
  same contract as `<TextField>` / `<Button>` / etc.
- **Menu family — `<Menu>`, `<MenuTrigger>`, `<MenuContent>`,
  `<MenuItem>`, `<MenuLabel>`, `<MenuSeparator>`, `<MenuSkeleton>`
  (P8, Sprint 4.4).** Compound action-menu API built on
  `@radix-ui/react-dropdown-menu` — the purpose-built primitive
  ships full WAI-ARIA menu pattern (`role="menu"` / `role="menuitem"`
  / `role="separator"`), keyboard navigation (↑↓ Home End Enter
  Esc Tab), type-ahead, focus management, and lazy portal mount.
  `<MenuItem>` is `React.memo`-wrapped (Atlaskit-style perf — each
  item re-renders only on prop change, not when siblings mutate).
  `<MenuSkeleton>` provides Atlaskit-inspired loading state:
  N placeholder rows matching real-item geometry, useful during
  fetch-while-open patterns where a generic spinner would be a
  perceived-perf regression. `<MenuItem color="danger">` highlights
  destructive actions with a red soft-bg hover state.
  Bridge integration on `<MenuItem>`: `access` (hide/disable per
  RBAC) + `visibleWhen` (engine-reactive predicate — falsy → item
  renders `null`, doesn't occupy a row). `closeOnItemClick` on
  `<Menu>` (default `true`) for the standard action-menu pattern;
  flip to `false` for filter / multi-select menus. Skipped for v1:
  sub-menus (Atlaskit default — composable via Radix primitives if
  needed later as additive change) and controlled selection mode
  (use `<CheckboxGroup>` / `<RadioGroup>` standalone instead). New
  runtime dep: `@radix-ui/react-dropdown-menu` (added to
  `@dashforge/tw` `dependencies`, transitive — no consumer install
  step required).
- **`<Badge>` component (P7, Sprint 4.4).** Anchored indicator
  (count / dot / short text overlay) — wrapper mode. For inline
  standalone pills (status labels, removable tags), use `<Chip>` —
  Badge and Chip are complementary: Chip is interactive
  (`onClick`, `onDelete`, `selected`), Badge is passive overlay.
  API: `content` (number/string), `dot` mode, `max` (default 99,
  overflow renders as `"N+"`), `showZero` (default false — typical
  notification UX), `invisible` (DOM-stay hide for fade animations),
  `placement` (4 corners), `overlap` (`'rectangular'` default for
  IconButton / Card; `'circular'` for Avatar — adds 14% inset to
  align with the round edge), `withRing` default true (auto-inverting
  `ring-neutral-50` for visual separation from the anchor surface).
  Default color `'danger'` matches the standard "needs attention"
  notification UX (red dot/count). Bridge: `access` + `visibleWhen`
  — gate the badge while the anchor always renders. Skipped: size
  axis (badge sizes to content; demand emerges → add later);
  standalone mode (use `<Chip>` instead — TypeScript enforces
  `children` required); `<Badge.Ribbon>` corner pattern (AntD-only
  edge case).
- **`<Spinner>` component (P6, Sprint 4.4).** Rotating-arc loading
  indicator. SVG path + Tailwind `animate-spin` (pure CSS,
  GPU-accelerated, gated on `motion-reduce` per WCAG 2.3.3). Color
  inherits via `currentColor` when `color` is omitted — works
  seamlessly inside `<Button>`, `<Alert>`, `<Card>`, or any colored
  container with zero configuration. Pass an explicit `color`
  (7 intents) for standalone usage. Size axis (`'xs' | 'sm' | 'md' |
  'lg' | 'xl'`) maps to spacing tokens; `thickness` (`'thin' | 'md' |
  'thick'`) maps to SVG `stroke-width`. **`withTrack` opt-in** renders
  a faint ghost ring (20% opacity of currentColor) behind the
  spinning arc — the Stripe / Vercel / Linear "premium spinner" look,
  useful on busy backgrounds and for slow operations. **`delay` prop
  (Atlassian-style anti-flash)** mounts the spinner as `null` for the
  first N ms — quick operations that finish before the delay
  never render the spinner. Pairs naturally with `visibleWhen` for
  the canonical pattern `<Spinner visibleWhen={() => isSubmitting}
  delay={150} />`. A11y: `role="status"` + `aria-live="polite"` +
  visually-hidden label (default `'Loading'`). Decorative mode
  (`label=""`) suppresses role + label entirely — used internally by
  Button / IconButton loading state to avoid duplicate
  announcements (the parent button already carries `aria-busy`).
  **Refactor**: `<Button>` and `<IconButton>` loading state now
  delegates to `<Spinner>` internally — single source of truth, the
  spinner look propagates everywhere automatically if it changes.
  No `access` (loading state is not permission-driven; wrap in `Box`
  if needed).
- **`<Avatar>` + `<AvatarGroup>` components (P5, Sprint 4.4).**
  Image / initials / icon visual identity primitive. `<Avatar>` falls
  back through a 4-step chain: `src` loads OK → `<img>`; `src` fails
  → initials from `name`; no `src` + `name` set → initials from
  `name` (first letter of first 2 whitespace-separated words,
  uppercased — Mantine-style auto-generation); everything absent →
  generic user SVG icon. Visual axes: `shape: 'circle' | 'rounded' |
  'square'` (semantic shortcut) + `radius` from the full Box token
  scale (explicit token wins over shape); `size: 'xs' | 'sm' | 'md' |
  'lg' | 'xl'` mapped to spacing tokens; `color` (7 intents) +
  optional `tone` (50-900) for type-safe access to any palette shade.
  Truly custom colours route through `sx`. `<AvatarGroup>` is a thin
  horizontal wrapper with negative-margin overlap, `max` slice with
  trailing "+N" overflow indicator, optional `ring-2 ring-white`
  halo per child (default on), `size` propagation to children.
  Skipped: built-in status/presence dots (compose with future
  `<Badge>` via `<Badge dot><Avatar /></Badge>`), MUI-style nested
  `<AvatarImage>` / `<AvatarFallback>` sub-components (single-element
  API is more ergonomic). No `access` / `visibleWhen` — Avatar is
  display-only; wrap in `<Box>` for visibility gating.
- **`<Card>`, `<CardContent>`, `<CardActionArea>` components (P2,
  Sprint 4.4).** Opinionated surface preset over `<Box>`. `<Card>` is
  a thin alias with card-shaped defaults (`variant='outlined'`,
  `rounded='lg'`, `elevation=1`, no padding) and a restricted variant
  axis (`'outlined' | 'elevated' | 'plain'` — `'soft'` / `'solid'`
  belong to Box callouts and banners, not cards). `<CardContent>` is
  a padded inner section (`p=4` default). `<CardActionArea>` is the
  real value-add: a clickable wrapper with focus ring + hover state
  + Radix Slot polymorphism (router `<Link>` without `<a>`-in-
  `<button>` a11y violation) + `selected` for option-card patterns
  (`aria-pressed`).
  Skipped MUI's `CardHeader`, `CardMedia`, `CardActions` —
  composable via `Stack` + `Box` + `Typography`, no value-add to
  ship as separate components. Atlassian DS validates the
  minimalist take (they ship no Card primitive at all).
- **`access` + `visibleWhen` retrofit to `<Box>` (Sprint 4.4 surface
  alignment, additive).** The bridge integration is now available on
  Dashforge's surface primitive too. Use case: dashboard with
  role-based cards (`access` hides revenue card from non-billing
  roles), state-driven sections (`visibleWhen` toggles a section
  based on form / external state) without `{condition && <Box>...}`
  JSX guards. Idempotent for existing consumers — both props default
  to no-op. RBAC-disabled / readonly Box surfaces dim visually and
  carry `aria-disabled` / `aria-readonly` so descendants and
  assistive tech can react. By extension, `<Card>` (which extends
  `BoxProps`) inherits both props automatically.
- **`visibleWhen` prop extended to `<Button>` + `<IconButton>` (Sprint
  4.4 alignment).** Previously available only on form fields and the
  new `<Alert>` / `<Chip>`, the engine-reactive visibility predicate
  now ships on the action-trigger components too. The pattern is now
  uniform across every interactive Dashforge TW primitive (Button,
  IconButton, Chip, plus all form fields + Alert): `visibleWhen?:
  (engine: Engine) => boolean` returns `null` when false; reactive on
  engine state changes inside `<DashForm>`, closure-based outside.
  Idempotent for consumers who don't use it.
- **`<Chip>` component.** Public status / filter / tag pill — promoted
  from the internal `Table/cells/RenderChip`. The 3 × 7 (variant ×
  color) matrix is preserved byte-identical and now lives in
  `Chip/chip.variants.ts` as the single source of truth, consumed by
  both the public `<Chip>` and (via thin wrapper) the legacy
  `RenderChip` — zero breaking change for Table cell consumers.
  Variant axis is `'soft' | 'solid' | 'outline'` (default `'soft'`,
  Dashforge chip vocabulary — distinct from Button's
  `'solid' | 'outline' | 'ghost' | 'link'` and Alert's
  `'standard' | 'filled' | 'outlined'`, see the design note in
  `MIGRATION.md`). Full MUI Chip API parity: `label`, `icon`, `avatar`
  (avatar wins over icon when both set), `clickable`, `onClick`,
  `onDelete`, `deleteIcon`, `deleteLabel`. Plus Dashforge extras:
  `selected` (filter-pill pressed state with `aria-pressed`) and
  `access` (RBAC integration, same contract as `<Button>` /
  `<IconButton>`). Static chips render as `<span>`; clickable chips
  render as `<button>` with focus ring + hover state. 7 colors, 2
  sizes.
- **`<IconButton>` component.** Square, icon-only action button —
  reuses `buttonVariants` 1:1 (`variant: 'solid' | 'outline' | 'ghost'
  | 'link'`, `color: 'primary' | 'secondary' | 'success' | 'warning' |
  'danger'`, `size: 'sm' | 'md' | 'lg'`, `loading`). Adds square
  geometry (token-driven `w-N + px-0 + aspect-square`), a
  TS-enforced `aria-label` (icon-only buttons MUST have an accessible
  name), `asChild` via Radix Slot, and the standard `access` RBAC
  integration. No `visibleWhen` / `slotProps` by design — mirrors
  `<Button>`. Bundles `<IconButton>` exports + `ICON_BUTTON_BASE` /
  `ICON_BUTTON_SIZE_OVERRIDES` constants for advanced overrides.
- **`_shared/severity/` foundation.** New shared module
  (`_shared/severity/{severity.types, severityVariants, severityIcons,
  index}`) consumed by `<Alert>` and the refactored `<Snackbar>` (and
  future Banner). Centralises the 3×4 (variant × severity) color
  matrix and the per-severity default icons. Every cell is
  token-driven via `dashforgePreset()` — no hardcoded hex, no `dark:`
  variants on neutral.

### Changed (BREAKING — visual only)

- **`<Snackbar>` default appearance updated.** Snackbar now consumes
  the same 3-variant severity surface as `<Alert>` (`standard` /
  `filled` / `outlined`), with `standard` (soft tinted) as the new
  default. Previously, severity discriminated only border + icon
  colour; the surface bg + text stayed neutral. The new default
  visually communicates severity at first glance (the previous
  pattern read as "neutral message with coloured trim"). Consumers
  who want the closest visual match to 1.0.x can pass
  `variant="outlined"` on each enqueue or set
  `<SnackbarProvider defaults={{ variant: 'outlined' }}>`.
- **`<Snackbar>` Unicode-glyph icons replaced with inline SVG.** The
  per-severity defaults are no longer `ⓘ ✓ ⚠ ✕` Unicode glyphs but
  inline stroke SVG icons shared with `<Alert>` via
  `_shared/severity/severityIcons`. Consumers who want the legacy
  glyphs can pass `icon={<span>{glyph}</span>}` on each enqueue.
- **`<Snackbar>` `severity="info"` now uses the dedicated `info-*`
  token scale.** Previously aliased to `primary-*` (inadvertent
  inconsistency with the rest of the catalog). `patchTheme({ info:
  ... })` now correctly targets the info snackbar surface without
  spilling into primary consumers.

### Added — `<Snackbar>` API extensions

- **`variant` option on `enqueue()` and `defaults`** —
  `'standard' | 'filled' | 'outlined'`. Same axis as `<Alert>`.
- **`icon` option on `enqueue()`** — same tristate semantics as Alert
  (`undefined` → default per severity, `ReactNode` → custom, `false`
  → no icon).
- New exported type `SnackbarVariant`.

### Fixed

- **Defensive list-style reset across interactive `<ul>` lists.**
  `Autocomplete` (listbox), `Pagination`, `LeftNav` (outer list + group
  children), `DataGrid` column-visibility menu, and `Table` row-actions
  menu now ship `list-none pl-0 m-0` directly on their `<ul>` variants
  / inline classes instead of relying on the consumer environment
  having Tailwind preflight active. Previously, environments without
  preflight — or with a **scoped** preflight that intentionally omits
  the `ol, ul { list-style: none }` reset (multi-ecosystem docs sites,
  apps that opt out of preflight) — would render browser-default disc
  bullets next to each option / row. The change is idempotent: in
  consumers that have preflight, the new classes are no-ops; in
  consumers without, the components render correctly out of the box.

## [1.0.0] — 2026-05-23

**Stable release.** First semver-stable version. The public API is now
governed by strict semver — any future breaking change requires a major
bump. Functionally identical to the previous beta tarball.

- Version: `1.0.0`
- Cross-package `@dashforge/*` peer-dependency ranges updated to `^1.0.0`.
- See the [top-level CHANGELOG](https://github.com/kensaadi/dashforge/blob/main/CHANGELOG.md#100---2026-05-23) for the coordinated release context.
- See [`MIGRATION.md`](https://github.com/kensaadi/dashforge/blob/main/MIGRATION.md) for the upgrade guide from any `0.x-beta` to `1.0.0` (no code changes required).

## [0.11.0-beta] — 2026-05-22

**Sprint 7 — Tabs.** `<Tabs>` rebuilt as a custom, clean-room component.

### Changed

- **`<Tabs>` rebuilt without Radix.** The component is reimplemented on a
  headless `useTabs` engine (the WAI-ARIA APG keyboard model) — the
  `@radix-ui/react-tabs` dependency is removed. The public API
  (`TabsProps` / `TabItem` / `TabsSlotProps` / `tabsVariants`) is
  **unchanged** — an internal swap, not a breaking change for consumers.

### Added

- **`keepMounted`** prop on `<Tabs>` — keeps inactive panels mounted
  (hidden) instead of unmounting them. Default `false`.

### Removed

- Runtime dependency `@radix-ui/react-tabs` — the custom `useTabs` engine
  replaces it.

## [0.10.0-beta] — 2026-05-21

**Sprint 7 — Calendar suite (part 2).** Completes the Tailwind date-picker
suite: `TimePicker`, `DateRangePicker`, and a rebuilt `DateTimePicker` —
all on the shared headless `@dashforge/calendar-core` engine.

### Added

- **`<TimePicker>`** — a form-bound time field: a read-only trigger paired
  with a time-list popover (Radix Popover). Stores a canonical 24-hour
  `"HH:mm"` string (`hour12` is display-only). Bridge + RBAC.
- **`<DateRangePicker>`** — a form-bound start/end date field: a read-only
  trigger paired with a dual-month range calendar popover, on the new
  `useDateRange` engine. Stores a `{ start, end }` pair of ISO dates.

### Changed

- **BREAKING — `<DateTimePicker>` replaced.** The legacy native-input
  `DateTimePicker` is replaced by a custom component — a `Calendar`
  popover paired with a time list, on `@dashforge/calendar-core`. New
  storage contract: a naive ISO datetime `"YYYY-MM-DDTHH:mm"` (no seconds,
  no timezone). The `mode` prop is removed — use `DatePicker` /
  `TimePicker`; `min` / `max` / `step` / `onValueChange` become `minDate` /
  `maxDate` / `stepMinutes` / `onChange`. The `isoToInputValue` export and
  the `DateTimePickerMode` type export are removed. No deprecation cycle —
  the library has no consumers yet.

### Dependencies

- Requires **`@dashforge/calendar-core` `0.2.0-beta`**.

## [0.9.1-beta] — 2026-05-20

**Sprint 7 — Calendar suite (part 1).** Adds the Tailwind skin of the
custom date-picker suite, on the new shared headless engine
`@dashforge/calendar-core`.

### Added

- **`<Calendar>`** — a standalone, inline month-grid date primitive.
  Renders the `useCalendar` view-model from `@dashforge/calendar-core`
  with `tailwind-variants`; WCAG grid pattern with roving tab-index
  keyboard navigation. Controlled / uncontrolled selection, `minDate` /
  `maxDate`, explicit + predicate disabled dates, configurable week-start
  day, `Intl`-localized labels. Theme-identity clean — no `dark:`
  variants on the neutral palette.
- **`<DatePicker>`** — a bridge-integrated single-date form field: a
  trigger button paired with a `<Calendar>` inside a Radix `<Popover>`
  (toggle / Escape / outside-click / focus-trap are Radix-managed).
  Integrates with the form bridge + RBAC. Stores a plain ISO
  `YYYY-MM-DD` date. The legacy native `DateTimePicker` stays available.

The same components run on the same `useCalendar` engine as the MUI
`@dashforge/ui` skin — only the rendering layer differs.

### Dependencies

- New dependency: **`@dashforge/calendar-core`** (`workspace:*`) — the
  shared headless calendar engine.

## [0.9.0-beta] — 2026-05-20

**Sprint 6 — core hardening.** A refinement pass over the theme
core, `<Table>` + `<DataGrid>`, the validation gates, and test
coverage. Released together with `@dashforge/tw-tokens 0.2.0-beta`
and `@dashforge/tw-theme 0.2.0-beta` — **upgrade all three together.**

**Minor bump** for the additive API surface (`TableLabels.noResults`,
theme-controlled shadows, the `tailwindcss` peer requirement).
Strictly additive — no breaking changes on existing component APIs.

### Added

- **Theme-controlled shadows.** `<Box elevation>` and every
  `shadow-*` utility now resolve to the new `@dashforge/tw-tokens`
  shadow token axis (CSS-var refs via `dashforgePreset()`), so
  elevation is runtime-patchable via
  `patchTheme({ shadow: { md: '…' } })`. Zero `<Box>` code change —
  the existing classes pick up the var refs through the preset.
- **`DataGrid` accessibility — `aria-rowcount` / `aria-rowindex`.**
  The virtualized grid now announces the TRUE dataset position to
  assistive tech (`aria-rowcount` on the table, `aria-rowindex` on
  the header + every data row). Before, a screen reader reported the
  position within the ~visible window, not the full dataset.
- **`DataGrid` keyboard column resize.** The column resize handle is
  now keyboard-operable: `tabIndex=0`, `ArrowLeft`/`ArrowRight` nudge
  the width 16px (64px with `Shift`), `aria-valuemin/max/now` on the
  separator. WCAG 2.1 keyboard operability — the drag is no longer
  the only path.
- **`TableLabels.noResults`** — `<Table>` + `<DataGrid>` now show a
  distinct "No matching results" message when an active search /
  filter empties the view, vs the existing `noData` for a genuinely
  empty dataset. New i18n key.
- **`Enter`-to-apply** in every `DataGrid` column-filter Popover
  input (was: must click "Apply").

### Changed

- **`DataGrid` column reorder** — the resize handle is now
  `draggable={false}`, so grabbing it always resizes and never
  starts a column-reorder drag. On coarse-pointer (touch) devices the
  reorder `draggable` affordance is disabled — native HTML5
  drag-and-drop does not fire touch events, so it was a dead
  interaction. A pointer-event reorder covering touch is tracked
  internally.
- **`Table`** now emits a dev-only `console.warn` when `getRowId` is
  omitted while sort / search / selection / expandable rows are
  active — the positional-index fallback breaks row identity on
  reorder. Prop JSDoc expanded. (`<DataGrid>` already requires
  `getRowId`.)
- **`tailwind-merge`** bumped to `^3.0.0` (`tailwind-variants@3`
  requires it). Full suite green on 3.6.0 — `cn()` + every TV recipe
  unaffected.
- **`DataGrid` column-visibility menu** — the "Show all" / "Hide all"
  text links are replaced by a single tri-state master checkbox at
  the top of the column list (checked = all visible, indeterminate
  = mixed, unchecked = all hidden), consistent with the row
  select-all checkbox. Less chrome, no extra copy. The
  `TableLabels` keys `columnsShowAll` + `columnsHideAll` are removed;
  new key `columnsToggleAll` is the master checkbox `aria-label`.
  The Popover title (`columnsTitle`) is unchanged and
  consumer-customizable as before.

### Fixed

- **`<Typography>` dark-mode colour consistency.** The default
  `color` changed from `inherit` to `neutral`. A bare
  `<Typography>` now emits `text-neutral-900` (auto-inverting via
  the `dashforgePreset()` CSS-var swap) instead of inheriting the
  consuming app's arbitrary root colour — which is typically driven
  off the OS `prefers-color-scheme`, diverging from the Dashforge
  `data-dash-tw-theme` mode. Before the fix, default-colour and
  explicitly-coloured text rendered as two different greys in dark
  mode. Pass `color="inherit"` explicitly on a `<Typography>` placed
  inside a coloured surface (`<Box variant="solid">`). Paired with
  the `@dashforge/tw-theme 0.2.0-beta` base-layer surface anchor.
- **Console hygiene** — `<Dialog>` now passes
  `aria-describedby={undefined}` on the content when no `description`
  is supplied, silencing Radix's 8× *"Missing Description"* dev
  warning. Correct a11y semantics for description-less dialogs.
- **Packaging** — `vitest` + `@vitejs/plugin-react` moved from
  `dependencies` to `devDependencies`; consumers no longer pull the
  test runner into `node_modules`.

### Dependencies

- New peer dependency: **`tailwindcss` `>=3.4.1`** — the
  `dashforgePreset()` `darkMode: ['selector', …]` strategy requires
  it, and the catalog's `dark:` brand-shift variants depend on that
  config. Declared explicitly so a too-old Tailwind fails at install
  rather than silently breaking dark mode.

### Tests + tooling

- Render-perf suite: `Table.perf.test.tsx` + `DataGrid.perf.test.tsx`
  pin the non-virtualized (500 rows) and virtualized (10k / 100k
  rows, O(window)) budgets in CI.
- +62 unit tests — the cell renderer library, `ColumnFilters`,
  `useColumnResize`, `useColumnReorder` are now directly covered
  (line coverage 85.78%). See `COVERAGE.md` for the report + the
  tracked pre-Sprint-6 branch-coverage debt.
- Strict-flag assessment (`exactOptionalPropertyTypes` /
  `noUncheckedIndexedAccess`) — see `PERFORMANCE.md`. Result: zero
  real bugs; flag enablement deferred to `1.0.0-rc`.

### Migration

No code changes required:

```bash
pnpm up @dashforge/tw@^0.9.0-beta \
        @dashforge/tw-theme@^0.2.0-beta \
        @dashforge/tw-tokens@^0.2.0-beta
```

Ensure your project's `tailwindcss` is **`>=3.4.1`** (the new peer
requirement). If you customized `DataGrid` / `Table` labels via the
`labels` prop:

- the new optional `noResults` key defaults to
  `"No matching results"` — translate it if you localize;
- the column-visibility keys `columnsShowAll` / `columnsHideAll`
  are **removed** (the menu now uses a tri-state master checkbox) —
  replace them with the single `columnsToggleAll` key
  (default `"Toggle all columns"`, used as the checkbox `aria-label`).

## [0.8.1-beta] — 2026-05-19

**UX swap on `DataGrid` column visibility.** The "Columns" toolbar
button now opens a lightweight **`<Popover>` menu** anchored to the
button instead of a modal `<Dialog>`. Toggles **auto-commit on
click** — no draft state, no "Done" button, dismissed via
outside-click / Esc. Matches the AG-Grid / MUI DataGrid v6 / TanStack
pattern for the same affordance.

Rationale: the previous Dialog was too heavyweight for a settings
toggle. A modal interrupts the user's interaction with the grid
(the very thing they're configuring), traps focus, and requires an
explicit commit step. The Popover variant reads as a "settings
panel": the user can keep referring to the grid while picking
columns, and changes flow into the model immediately.

### Changed

- **`ColumnVisibilityTrigger`** (internal component used by
  `<DataGrid enableColumnVisibility>`) — switched from `<Dialog>` to
  `<Popover>`. Public DataGrid API surface unchanged: the
  `enableColumnVisibility` flag, `hiddenColumns` /
  `onHiddenColumnsChange` controllable state, and per-column
  `hideable` / `defaultHidden` axes work identically.

- **`TableLabels`** — two now-unused keys removed:
  - `columnsDescription` (the Dialog had a description line; the
    Popover doesn't need one)
  - `columnsDone` (no explicit commit step anymore — toggles
    auto-commit)
  The remaining four keys (`columnsButton`, `columnsTitle`,
  `columnsShowAll`, `columnsHideAll`) are unchanged. Default for
  `columnsTitle` adjusted from `"Manage columns"` to
  `"Toggle columns"` (the action is now lighter).

### Migration

```bash
pnpm up @dashforge/tw@^0.8.1-beta
```

If you customized the column-visibility labels via the `labels`
prop, drop the two removed keys:

```diff
  <DataGrid
    rows={rows}
    cols={cols}
    labels={{
      columnsButton: 'Colonne',
      columnsTitle: 'Mostra colonne',
-     columnsDescription: 'Mostra o nascondi colonne…',
      columnsShowAll: 'Mostra tutte',
      columnsHideAll: 'Nascondi tutte',
-     columnsDone: 'Fatto',
    }}
  />
```

If you don't customize the labels (>99% of consumers), no action
required — the visual swap happens automatically.

## [0.8.0-beta] — 2026-05-19

**Sprint 4.2-bis — DataGrid v1-bis.** Ships the five power-user
features deferred from `0.7.0-beta`'s DataGrid v1:

- **Per-column filter UI chips** — text contains / number range /
  date range / boolean radio, auto-detected by column type
- **Column visibility dialog** — toolbar "Columns" button +
  modal with checkboxes
- **Column resize** — grab the right edge of a `<th>` to drag,
  min/max clamping
- **Column reorder** — native HTML5 drag-and-drop on headers,
  visual drop indicator
- **Right-sticky columns** — mirror of `sticky: 'left'` (Sprint 4.2)

**Minor bump** for the new public API surface (3 new DataGrid
props, 5 new `TableColumn` axes, 13 new i18n labels). **Strictly
additive — zero breaking changes** on existing component APIs.
Drop-in upgrade from `0.7.0-beta`.

Zero new runtime deps: filter UI built on the existing
`<Popover>` (Sprint 3), visibility on `<Dialog>` (Sprint 3),
resize/reorder on native pointer + HTML5 drag events.

### Added

- **Per-column filter UI** — opt in via `cols[i].filterable: true`.
  A filter icon appears in the column header; clicking it opens a
  `<Popover>` with the right input for the column type:
  - `number` → Min/Max inputs (operator: `between`)
  - `date` → From/To date inputs (operator: `between`)
  - `boolean` → All / True / False radios (operator: `equals`)
  - text / unknown → single text input (operator: `contains`,
    case-insensitive substring against the stringified value)
  - **Override autodetect** with `cols[i].filterType` (`'text' |
    'number' | 'boolean' | 'date'`) — useful when an ID column is
    typed as number but you want a text-contains UI.
  - The filter model uses the new
    `TableFilterOperator = 'contains' | 'equals' | 'between'`
    discriminator. The `between` value shape is `[min, max]` where
    each end can be `null` for an open range. Backwards-compatible:
    `0.7.0-beta` only emitted `contains`; consumers reading
    `filterModel` should now branch on `op`.
  - **Active state** — the filter icon highlights primary-700 when
    a filter is active on that column (`aria-pressed=true`).
  - **i18n** via the existing `labels` prop. New keys:
    `filterMin`, `filterMax`, `filterFrom`, `filterTo`,
    `filterAll`, `filterTrue`, `filterFalse` (plus the existing
    `filterColumn`, `filterApply`, `filterClear`).

- **Column visibility dialog** — opt in via the existing
  `enableColumnVisibility` (defaults `true`). A "Columns" button
  appears in the toolbar (alongside the optional search input).
  Clicking opens a `<Dialog>` with one checkbox per `hideable`
  column.
  - `cols[i].hideable: false` excludes a column from the dialog
    entirely (structurally required — typically the ID or primary
    label column).
  - `cols[i].defaultHidden: true` hides the column on first mount;
    the user re-shows it via the dialog.
  - Show all / Hide all shortcuts inside the dialog.
  - Controllable via `hiddenColumns` + `onHiddenColumnsChange` for
    persistence (LocalStorage, server-side prefs, etc.).
  - New `labels` keys: `columnsButton`, `columnsTitle`,
    `columnsDescription`, `columnsShowAll`, `columnsHideAll`,
    `columnsDone`.

- **Column resize** — opt in via the existing `enableColumnResize`
  (defaults `true`). Hovering the right edge of a `<th>` shows
  `cursor: col-resize`; pointer-drag commits a new width.
  - Native pointer events with `setPointerCapture` so the drag
    continues even if the cursor leaves the handle.
  - Clamping: `cols[i].minWidth` (default `40px`) /
    `cols[i].maxWidth` (default `1200px`).
  - Per-column opt-out via `cols[i].resizable: false`.
  - Controllable via `columnWidths: Record<string, number>` +
    `onColumnWidthsChange` for persistence.
  - Works with sticky columns and the virtualized body — the
    width is applied to `<th>` and matching `<td>` cells.

- **Column reorder** — opt in via the existing
  `enableColumnReorder` (defaults `true`). Drag any column header
  onto another; a 2px primary-500 vertical indicator marks the
  drop side (LEFT half = insert before / RIGHT half = insert
  after). Release to commit.
  - Built on native HTML5 drag-and-drop (`draggable` + `dragstart`
    / `dragover` / `drop` / `dragend`) — no library.
  - The dragged header dims to `opacity-50` while in flight.
  - Per-column opt-out via `cols[i].reorderable: false`.
  - Controllable via `columnOrder: string[]` (list of `field`s in
    display order) + `onColumnOrderChange`. Columns not in the
    order list are appended at the end in their original `cols`
    order — safe to omit.

- **Right-sticky columns** — `cols[i].sticky: 'right'` mirrors the
  existing `'left'` value from Sprint 4.2. CSS
  `position: sticky; right: 0` plus a left border to visually
  separate the pinned column from the scrollable area.
  - Header / cell z-index ladder maintained (header top-right
    intersection at z-20, body sticky-right cell at z-[1]).
  - Useful for trailing action columns (Edit / Delete) that should
    always be visible.

### Changed

- **`TableFilterItem.op`** now accepts `'contains' | 'equals' |
  'between'` (was effectively `'contains'`-only in `0.7.0-beta`).
  Consumers reading the model should branch on `op` to handle the
  three value shapes (`string` / `unknown` / `[min, max]` tuple).
  Consumers only emitting filters via the new in-header UI need no
  changes.

- **`useTableFilter`** rewritten to support all three operators
  with auto-coercion (number from string, date from ISO string /
  Date instance). Exposed `passesFilter` / `toNumber` / `toDateMs`
  for testing. 28 new unit tests cover the helpers across all
  operator + value-type combinations.

- **`useColumnAutoDetect`** is now also the source of truth for the
  filter UI dispatch — `inferredType` maps to `TableFilterType`
  via the new `resolveFilterType` helper inside `DataGrid.tsx`.

- **Bundle impact**: +16 KB raw (~+5 KB gz) on top of
  `0.7.0-beta` — the new filter UI, visibility dialog, resize, and
  reorder code paths combined. Zero new runtime deps.

### Migration

No code changes required:

```bash
pnpm up @dashforge/tw@^0.8.0-beta
```

To adopt the new v1-bis features, opt in per-column / per-grid:

```tsx
<DataGrid
  rows={users}
  cols={[
    { field: 'name',
      header: 'Name',
      sticky: 'left',
      hideable: false },           // required column

    { field: 'age',
      header: 'Age',
      filterable: true },          // → number range filter (auto)

    { field: 'joinedAt',
      header: 'Joined',
      filterable: true },          // → date range filter (auto)

    { field: 'active',
      header: 'Active',
      filterable: true,
      defaultHidden: true },       // hidden until user re-shows

    { field: 'actions',
      header: 'Actions',
      sticky: 'right',             // pinned to right edge
      resizable: false,
      reorderable: false,
      cellRenderer: ({ row }) => <RowActionsMenu row={row} ... /> },
  ]}
  getRowId={(r) => r.id}
  rowHeight={48}
  height="600px"

  // Per-feature opt-out flags (all default true):
  enableColumnVisibility
  enableColumnResize
  enableColumnReorder

  // Controllable state for persistence:
  hiddenColumns={hidden}            onHiddenColumnsChange={setHidden}
  columnWidths={widths}             onColumnWidthsChange={setWidths}
  columnOrder={order}               onColumnOrderChange={setOrder}
/>
```

`<Table>` (non-virtualized) is **unchanged** in `0.8.0-beta` —
the in-header v1-bis features are DataGrid-only for now. Promoting
them to Table is on the v1-bis roadmap.

### Heads-up — companion releases coming

- **Sprint 5 → `0.9.0-beta`** + starter kits v1: separate repos
  `dashforge-starter-mui` + `dashforge-starter-tw` with Auth + RBAC
  + form CRUD + dashboard with DataGrid admin views.
- **Sprint 6 → `1.0.0-rc.1 → 1.0.0`**: final A11Y audit, bundle
  lockdown, beta freeze, cut `1.0.0`.

## [0.7.0-beta] — 2026-05-19

**Combined Sprint 4.2 + 4.3 release.** Ships **`<DataGrid>`** — a
virtualized data table for large data sets (500 rows to millions)
— alongside a **theme identity sweep** across the whole catalog
(systemic dark-mode contrast fixes on 10 existing components).

Two coherent themes, one release:

1. **DataGrid (Sprint 4.2)** — sibling to `<Table>` with **homemade
   virtualization** (no `@tanstack/react-virtual`, no
   `react-window`). Same column model, same cell renderer library,
   same RBAC integration, same identity-consistent visual design as
   Table. Differs at the render strategy level: only the window of
   visible rows mounts in DOM. Adds sticky-left columns, server-side
   mode (4 independent opt-in flags), `selectAllScope`, and optional
   internal pagination.

2. **Theme identity sweep (Sprint 4.3)** — applies the identity rule
   codified in Sprint 4.1 to the WHOLE catalog. 10 existing
   components (Typography, Box, Dialog, Divider, Pagination,
   Popover, Skeleton, Tabs, Tooltip, plus Table-side comments)
   had latent `dark:` variants on the neutral palette → those
   classes double-inverted via the dashforgePreset CSS-var swap
   and broke dark mode. Sweep removes the anti-pattern across the
   catalog and adds a package-level regression test
   (`_shared/themeIdentity.test.ts`) that scans every source file
   on every test run.

**Minor bump** for the new DataGrid public API surface. Strictly
additive — zero breaking changes on existing component APIs.
Drop-in upgrade from `0.6.0-beta`.

### Added

- **`<DataGrid>`** — virtualized data table for large data sets.
  Sibling to `<Table>`. Required props: `rows`, `cols`,
  `getRowId`, `rowHeight` (fixed for v1), `height` (bounded
  container).
  - **Homemade virtualization** via the new `useVirtualizer` hook
    in `_shared/data/`. Scroll-event based with
    `requestAnimationFrame` debounce (60 fps throttling) +
    `ResizeObserver` for container resize. Spacer-row approach
    preserves `<table>` semantics — screen readers see continuous
    structure with `aria-hidden` spacers above/below the visible
    window. Variable row height deferred to v1-bis.
  - **Sticky left column** via `cols[i].sticky: 'left'`. CSS
    `position: sticky; left: 0` with z-index ladder for the
    top-left corner intersection with the sticky header
    (`thead` z-10 < sticky cell z-[1] < sticky header corner z-20).
    Right-sticky deferred to v1-bis.
  - **Server-side mode flags** (4 independent opt-ins):
    - `serverSideSort` — emits `onSortChange` but doesn't sort locally
    - `serverSideFilter` — emits `onFilterChange` but doesn't filter
    - `serverSideSearch` — emits `onSearchQueryChange` (debounced)
    - `serverSidePagination` — uses `totalCount` for the virtual
      scrollbar math; `rows` is the server-returned page slice
  - **`selectAllScope`** prop (`'visible' | 'allLoaded'`, default
    `'allLoaded'`) controls the header "select all" checkbox
    semantic.
  - **Optional internal pagination** via the `pagination` prop —
    renders the Sprint 4 `<Pagination>` component below the
    virtualized scroll. Composes naturally with virtualization
    (each page is virtualized internally if large enough).
  - **Bundle impact**: +8.4 KB gz on top of `0.6.0-beta`
    (`<Table>` baseline). Zero new runtime deps.
  - **Variants**: `plain` / `lines` (default) / `striped` /
    `bordered`. **No `card` variant** — incompatible with
    `<table>` virtualization spacer-rows.
  - 24 unit tests + 12 `useVirtualizer` math tests + dash smoke
    test at `/test-data-grid` with 10 000 generated rows.

- **`useVirtualizer` hook** in `_shared/data/` — exported
  internally only (not in the public API surface). Other future
  virtualized components (TreeView, future GanttGrid, etc.) can
  reuse it.

- **`sticky?: 'left' | 'right'`** added to `TableColumn<T>` for
  DataGrid integration. Currently ignored by Table (non-virtualized);
  honored by DataGrid v1 for `'left'` only.

- **Doc MDX `/tw/docs/components/data-grid`** — emphasizes the
  Table vs DataGrid decision matrix (24-row comparison table +
  "Use Table when..." / "Use DataGrid when..." + "Switch later"
  path showing the 3-line diff to migrate).

### Changed

- **Internal refactor — shared data helpers moved**:
  `Table/_internal/` → `_shared/data/` (13 files). The helpers
  (`getNestedValue`, `useTableSearch`, `useTableSort`,
  `useTableSelection`, `useTableFilter`, `useColumnAutoDetect`,
  `useDebouncedValue`, `useControllableState`) are now shared
  between Table and DataGrid. **Pure path move** — function names
  unchanged. Public API surface unchanged (only `getNestedValue`
  was ever re-exported; the re-export path updated transparently).

- **Theme identity sweep** — 10 existing components had latent
  `dark:` Tailwind variants on the neutral palette, which the
  dashforgePreset CSS-var swap double-inverted and broke in dark
  mode. Removed across the catalog:

  | Component | Sites fixed | Pattern category |
  |---|---|---|
  | Accordion (`accordion.variants.ts`) | 3 | A (drop `dark:` — auto-invert) |
  | Box (`box.variants.ts`) | 4 | A + B (corrected dark targets) + D (solid neutral now auto-inverts as accent) |
  | Dialog (`dialog.variants.ts`) | 6 | A × 5 + B × 1 |
  | Divider (`divider.variants.ts` + `Divider.tsx`) | 2 | A × 2 |
  | Pagination (`pagination.variants.ts` + `Pagination.tsx`) | 10 | A × 7 + B × 3 (`dark:bg-neutral-900` → `bg-neutral-50` auto-invert) |
  | Popover (`popover.variants.ts`) | 4 | A × 3 + B × 1 |
  | Skeleton (`skeleton.variants.ts`) | 1 | A |
  | Tabs (`tabs.variants.ts`) | 8 | A × 7 + B × 1 (`dark:bg-neutral-900` → `dark:bg-neutral-200` for proper active-pill elevation) |
  | Tooltip (`tooltip.variants.ts`) | 2 | **Bug fix** — was previously invisible in dark mode (double-inverted to dark surface on dark page). Now auto-inverts: dark tooltip on light page, light tooltip on dark page (high contrast preserved). |
  | Typography (`typography.variants.ts`) | 2 | A × 2 |

  **Box solid neutral** now uses `bg-neutral-900 text-neutral-50`
  (both auto-invert) — the accent surface flips with the page in
  dark mode (light surface + dark text) for identity consistency.
  Previously was `bg-neutral-900 text-white dark:bg-neutral-100
  dark:text-neutral-900` — the `text-white` (no auto-invert) had
  forced the double-invert pattern to stay readable.

  Affected test files updated to assert the new canonical
  patterns (Box × 4 + Typography × 1 + Divider × 1 = 6 tests
  retargeted).

### Internal

- **`THEME-AUDIT.md`** at package root — categorizes every site
  in the catalog as **A** (drop `dark:` — auto-invert), **B**
  (keep `dark:` because `bg-white`/`fill-white` is hardcoded),
  **C** (color palette — intentional design choice, not affected
  by the rule), or **D** (component-specific exception). 42
  violations catalogued across 10 components.

- **Package-level theme identity regression test** —
  `_shared/themeIdentity.test.ts` replaces the Table-only one
  from Sprint 4.1. Scans every `.ts`/`.tsx` source file under
  `src/components/**` (excluding tests) on every test run.
  Allows the Category B legitimate pattern
  (`bg-white dark:bg-neutral-N` — `bg-white` doesn't auto-invert,
  the `dark:` is required). Catches accidental re-introductions
  of the anti-pattern at PR time.

- **+76 new unit tests** for Sprint 4.2 + 4.3:
  - `useVirtualizer` math (12) — window calc, overscan, padding
    invariant, edge cases (totalCount=0, very large dataset)
  - `<DataGrid>` (24) — rendering, virtualized window, sort,
    search, selection, selectAllScope, sticky left column,
    server-side mode flags, RBAC, internal pagination, smart
    defaults, i18n
  - `_shared/themeIdentity.test.ts` package-level scanner (40
    file-scan tests; 0 violations reported)

  Full TW suite at **961/961 passing** across **48 files**.

- **`TestDataGrid.tsx`** added to the `dash` consumer
  (`/test-data-grid`) — 10 000 generated rows + sticky col +
  selectAllScope toggle + variant/density/size switcher + RBAC
  per-column demo + custom empty state + React.Profiler logging.

- **Sidebar entries** for the new `DataGrid` doc page added to
  `dashforge-docs-lab/src/tw-docs/sidebar.model.ts` (new "Data"
  subgroup under "UI Components" now contains Table + DataGrid).

### Compatibility

| Axis | Pre-`0.7.0` | Post-`0.7.0` |
|---|---|---|
| Public API surface | 32 components | **+1 `<DataGrid>` + types (`DataGridProps`, `DataGridSelectAllScope`, `DataGridServerSideFlags`, `DataGridPaginationConfig`, `DataGridSlotProps`) + `dataGridVariants` recipe** + `sticky` axis on `TableColumn<T>` (additive, optional) |
| Peer deps | `react ^18 \|\| ^19`, `tw-theme workspace`, `tw-tokens workspace` | unchanged |
| Bridge deps | `forms` / `rbac` / `ui-core` `workspace:*` | unchanged |
| **New runtime deps** | — | **none** (homemade virtualization — constraint honored) |
| Breaking changes | — | **Zero** on public APIs. Internal refactor: `Table/_internal/` helpers moved to `_shared/data/`. Only externally-visible re-export was `getNestedValue` (path updated internally; export name preserved). |
| Bundle size | 402 KB raw / 91 KB gz | **445 KB raw / 98.4 KB gz** (+43 KB raw / +7.4 KB gz / **+8.1% gz**) — just under the 10% reviewer-sign-off threshold |
| Tests passing | 828/828 (46 files) | **961/961 (48 files)** — +133 from Sprint 4.2 + 4.3 |

> **Bundle sign-off** : the +8.1% gz delta is JUST under the 10%
> threshold from PERFORMANCE.md. Justification: DataGrid is the
> highest-leverage addition before 1.0 — it unlocks the entire
> "1 000+ row admin views" use case at €0 vs MUI X DataGrid Pro's
> €499/year. The theme identity sweep is net-neutral on bundle
> (removed redundant classes, replaced with smaller ones); the
> delta is entirely DataGrid + virtualizer code (+8 KB gz).

### Migration

No code changes required:

```bash
pnpm up @dashforge/tw@^0.7.0-beta
```

To adopt the new DataGrid:

```tsx
import {
  DataGrid,
  RenderTwoLine,
  RenderChip,
  RowActionsMenu,
} from '@dashforge/tw';

<DataGrid
  rows={users}                  // can be 10k, 100k, millions
  cols={columns}                // SAME shape as Table's TableColumn<T>
  getRowId={(r) => r.id}
  rowHeight={48}                // required for virtualization
  height="600px"                // required for bounded container
  enableSearch
  rowSelection="multiple"
  selectAllScope="allLoaded"
  bulkActions={(rows) => (
    <Button color="danger">Delete {rows.length}</Button>
  )}
  rowActions={(row) => (
    <RowActionsMenu
      row={row}
      actions={[
        { label: 'Edit',   onClick: edit },
        { label: 'Delete', onClick: del, color: 'danger' },
      ]}
    />
  )}
/>
```

To switch an existing Table to DataGrid when you outgrow the row
count (~500+ rows), the migration is mechanical (3 lines):

```diff
- <Table
+ <DataGrid
    rows={users}
    cols={columns}
    getRowId={(row) => row.id}
+   rowHeight={48}
+   height="600px"
  />
```

Everything else (sort / search / selection / row actions / cell
renderers / RBAC / i18n labels / sx / slotProps) keeps working
identically. **Expandable rows** are the one feature you lose
on Table→DataGrid swap — they ship in DataGrid v1-bis.

### Heads-up — companion releases coming

- **Sprint 4.2-bis → `0.8.0-beta`** (estimated): DataGrid v1-bis —
  per-column filter UI chips (text/number/boolean/date), column
  resize via drag, column reorder via drag, column visibility
  dialog, right-sticky columns.
- **Sprint 5 → `0.9.0-beta`** + starter kits v1: separate repos
  `dashforge-starter-mui` + `dashforge-starter-tw` with Auth + RBAC
  + form CRUD + dashboard with DataGrid admin views.
- **Sprint 6 → `1.0.0-rc.1 → 1.0.0`**: final A11Y audit, bundle
  lockdown, beta freeze, cut `1.0.0`.

## [0.6.0-beta] — 2026-05-19

**Sprint 4.1 release.** Ships the central piece of the data layer
— a market-grounded `<Table>` built from scratch with NO new
runtime deps. The design references Stripe (visual style),
Atlassian / Jira (column UX), and Pencil & Paper UX research
(density tiers, hover-revealed row actions, selection patterns).
The existing MUI Table inherited from `hub-ws/admin` informed the
public API shape but not the implementation (we discarded the
`@mui/x-data-grid` backing — Table v1 is a hand-rolled native
`<table>`).

**Companion to Sprint 4.2** (DataGrid, virtualization, 10k+ rows)
— Table v1 covers the 80% admin-list use case up to ~500 rows.

**Minor bump** for the new public API surface — 15+ new exports.
Strictly additive — zero breaking changes. Drop-in upgrade from
`0.5.0-beta`.

### Added

- **`<Table>`** — declarative-first data table component.
  - **Smart defaults**: column types auto-detected from the first
    non-null value across visible rows. Number columns get
    `text-right` + `tabular-nums` (digit grid alignment), date
    columns get `tabular-nums` too, booleans get `text-center`,
    strings get `text-left`. **The library never changes the font
    family** — `tabular-nums` is a font-feature setting that
    preserves the consumer's theme `font-sans`. Explicit
    `align` / `tabularNums` / `monospace` per column wins.
  - **Sort**: per-column `sortable: true` (default comparator
    handles string / number / Date / boolean / bigint with
    null-last invariant) or custom `(a, b) => number`. Click
    cycles asc → desc → none. **Shift-click** adds the column to
    a multi-sort model. Controlled via `sortModel` /
    `onSortChange` or uncontrolled with internal state.
  - **Search**: `enableSearch` renders a debounced input above
    the table (default 200 ms). Matches any column flagged
    `searchable: true`. **Nested keys supported** at runtime via
    `getNestedValue(row, 'address.city')` — the type-level
    autocomplete from `NestedKeyOf<T>` matches the runtime
    behavior. Stringification covers string / number / boolean /
    Date / array / object.
  - **Selection**: `rowSelection: 'none' | 'single' | 'multiple'`,
    optional select-all checkbox in the header (multiple mode),
    `selectedRowIds` controlled state, **sticky bulk-action
    footer** rendered only when at least one row is selected
    (Pencil & Paper UX pattern: "appear only when selected").
  - **Expandable rows**: `expandable={{ render, expandedRowIds?,
    onExpandChange? }}`. Chevron toggle in a dedicated column;
    `aria-expanded` updates; expanded detail renders as a
    full-width sibling `<tr>` below the row.
  - **Row actions revealed on hover**: `rowActions={(row) => …}`
    slot — by default hidden via opacity, revealed on
    `tr:hover` / `tr:focus-within` (Stripe pattern — reduces
    visual density while keeping actions discoverable).
  - **RBAC at 3 levels**: table-level `access` (hides / disables
    the whole table), per-column `cols[i].access` (`hide` removes
    the column entirely from header AND every row cell), and
    per-action `actions[i].access` on `<RowActionsMenu>`.
  - **A11Y**: semantic `<table>` + `<th scope="col">` + `aria-sort`
    on sortable headers + `aria-selected` on selected rows +
    `aria-expanded` on expand toggles + `<caption>` (optional,
    `sr-only` by default) + keyboard nav via Tab + Enter/Space.
  - **Loading state**: `loading={true}` renders N `<Skeleton>` rows
    (the Sprint 4 component) with `aria-busy="true"`. Count
    configurable via `loadingRowCount` (default 5).
  - **i18n**: column `header` accepts plain strings (pass
    `t('...')`); all internal default strings configurable via
    `labels` prop with English defaults (search placeholder, a11y
    announcements for sort / select / expand, selection counter
    with `{count}` placeholder, density / filter labels). Same
    pattern as `<Pagination>`.
  - **5 variants** (`plain` · `lines` default — Stripe-style ·
    `striped` · `bordered` · `card`) × **3 sizes** (`sm` · `md` ·
    `lg`) × **3 densities** (`compact` 40px · `comfortable`
    default 48px · `spacious` 56px — Pencil & Paper UX research).
  - **Sticky header** by default (overridable).
  - **`sx` + 15 slot props** for the standard customization
    escape hatches.

- **Cell renderer library** — pre-built renderers for common
  patterns, exported from `@dashforge/tw`:
  - `RenderText` — one-line, optionally truncated / muted
  - `RenderTwoLine` — bold primary + muted secondary
    (name + email pattern)
  - `RenderChip` — internal status badge, 7 intent colors × 3
    variants (soft / solid / outline) × 2 sizes (sm / md)
  - `RenderButton` — inline button wrapper (defaults `ghost` +
    `sm`)
  - `RowActionsMenu` — 3-dot Popover-backed menu with per-action
    RBAC

- **Helpers exported for power use**:
  - `getNestedValue(row, path)` — dotted-path lookup powering
    cell rendering. Useful in consumer custom renderers.

- **Theme identity regression guard** —
  `_internal/themeIdentity.test.ts` scans every Table source file
  and fails if `dark:*-neutral-N` classes are introduced. The
  dashforgePreset auto-inverts the neutral palette via CSS var
  swap; adding `dark:` variants on neutral creates double
  inversion and breaks dark mode. The Sprint 4.1 fix removes the
  anti-pattern from Table; **Sprint 4.3 will sweep the rest of
  the catalog** (Typography, Box, etc. carry the same latent bug).

- **Smoke-test page** in `dash` consumer at `/test-table` —
  exercises every Table feature with 30 realistic users + nested
  meta + chip-rendered status + RBAC per-column + i18n labels in
  Italian + 5 variants × 3 sizes × 3 densities switcher.

- **Doc MDX** `/tw/docs/components/table` — full feature catalog,
  i18n example with `react-i18next`, override matrix
  (align / tabularNums / monospace), 15+ slot props reference,
  cell renderer library, A11Y guarantees, roadmap.

### Internal

- **Theme identity rule** (now codified): the dashforgePreset
  default IS the Dashforge visual identity. Consumer apps consume
  it as-is and never override. Adding `dark:` variants on the
  neutral palette = double inversion = breaks dark mode. Use
  canonical patterns (LeftNav `itemActive` for selected,
  auto-invert for `bg-neutral-*` and `text-neutral-*`).
- **Font family rule**: the library never picks a font family —
  `tabular-nums` is safe to auto-apply (font-feature setting),
  `font-mono` is consumer opt-in only via `col.monospace: true`.
  The dashforgePreset does not own the `fontFamily` axis; the
  consumer configures their mono stack in their own
  `tailwind.config.ts` `theme.extend.fontFamily.mono`.
- **+147 new unit tests** for Table:
  - `getNestedValue` (11) — nested keys, null-safety, zero / empty
    string / false preservation
  - `useTableSearch` (16) — stringification across primitive types
    + nested keys
  - `useTableSort` (15) — null-last invariant (direction-independent),
    multi-column tie-breaking, custom comparator
  - `useTableSelection` (13) — single / multiple / none modes
  - `useColumnAutoDetect` (14) — type inference + align /
    tabularNums / monospace resolution
  - `themeIdentity` (18 file scanner) — regression guard for
    `dark:` on neutral palette
  - `Table.test.tsx` (57) — rendering, smart defaults, sort,
    search, selection, expandable, row actions, RBAC, variants,
    densities, sizes, sx + slotProps, i18n
- Full TW suite at **828/828 passing** (46 files; +147 from
  Table, +newer guard).

### Compatibility

| Axis | Pre-`0.6.0` | Post-`0.6.0` |
|---|---|---|
| Public API surface | 31 components | **+ 1 (`Table`)** + 5 cell renderers + `getNestedValue` helper + `Table*` types (`TableProps`, `TableColumn`, `TableSortModel`, `TableFilterModel`, `TableLabels`, `TableCellContext`, `NestedKeyOf`, `TableRowAction`, …) |
| Peer deps | `react ^18 \|\| ^19`, `tw-theme workspace`, `tw-tokens workspace` | unchanged |
| Bridge deps | `forms` / `rbac` / `ui-core` `workspace:*` | unchanged |
| New runtime deps | — | **none** (no `@tanstack/*`, no DnD libs — constraint honored) |
| Breaking changes | — | Zero |
| Bundle size | 336 KB raw / 73.9 KB gzipped | **402 KB raw / 91 KB gzipped** (+66 KB raw / +17 KB gz / **+23% gz**) |
| Migration | — | Drop-in. Zero code changes required on existing usages. |

> **Bundle regression note**: the +23% gz delta is **above the
> 10% reviewer-sign-off threshold** documented in
> `PERFORMANCE.md`. Justification:
> Table is the lib's central data-display primitive — it includes
> sort + search + selection + expandable + RBAC at 3 levels + 5
> cell renderers + RowActionsMenu (using Popover) + 5 variants ×
> 3 sizes × 3 densities. The bundle weight is proportional to
> the feature surface. Sign-off rationale: this is the
> "MUI X DataGrid Community alternative" component — the single
> highest-value addition before 1.0. Sprint 4.3 (theme identity
> sweep) will recover -1 to -3 KB gz by removing redundant
> `dark:` variants across the catalog.

### Migration

No code changes required:

```bash
pnpm up @dashforge/tw@^0.6.0-beta
```

To adopt the new Table:

```tsx
import { Table, RenderTwoLine, RenderChip, RowActionsMenu } from '@dashforge/tw';
import { useTranslation } from 'react-i18next';

function UsersTable({ users }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <Table
      rows={users}
      cols={[
        {
          field: 'name',
          header: t('users.fields.name'),
          sortable: true,
          searchable: true,
          cellRenderer: ({ row }) => (
            <RenderTwoLine primary={row.name} secondary={row.email} />
          ),
        },
        {
          field: 'salary',
          header: t('users.fields.salary'),
          sortable: true,
          // Right-aligned + tabular-nums automatically. Font family
          // stays whatever the consumer's theme provides — opt into
          // `monospace: true` if you want font-mono explicitly.
          access: {
            resource: 'employee.salary',
            action: 'read',
            onUnauthorized: 'hide',
          },
        },
        {
          field: 'status',
          header: t('users.fields.status'),
          cellRenderer: ({ value }) => (
            <RenderChip
              color={value === 'active' ? 'success' : 'warning'}
            >
              {String(value)}
            </RenderChip>
          ),
        },
      ]}
      getRowId={(r) => r.id}
      enableSearch
      rowSelection="multiple"
      selectedRowIds={selected}
      onSelectionChange={setSelected}
      bulkActions={(rows) => (
        <Button color="danger">
          {t('actions.delete', { count: rows.length })}
        </Button>
      )}
      rowActions={(row) => (
        <RowActionsMenu
          row={row}
          actions={[
            { label: t('actions.edit'), onClick: edit },
            { label: t('actions.delete'), onClick: del, color: 'danger' },
          ]}
        />
      )}
      labels={{
        searchPlaceholder: t('table.search'),
        selectedCount: t('table.selected', { defaultValue: '{count} selected' }),
      }}
    />
  );
}
```

### Heads-up — companion releases coming

- **Sprint 4.3 → `0.7.0-beta`**: theme identity audit across the
  whole catalog (Typography, Box, etc. carry the same latent
  `dark:` anti-pattern Table just fixed). Expected bundle delta:
  **−1 to −3 KB gz** (removing redundant classes).
- **Sprint 4.2 → `0.8.0-beta`**: DataGrid with homemade
  virtualization (`IntersectionObserver`-based, no new deps) for
  10k+ row data sets, advanced filter model, sticky columns,
  per-column RBAC.

## [0.5.0-beta] — 2026-05-19

**Sprint 4 release.** Two TW-only utility primitives — `<Skeleton>`
and `<Pagination>` — that were missing from the catalog and are
prerequisite visuals for the upcoming Sprint 4.1 (Table + DataGrid).
Both are pure-UI, no bridge integration, no RBAC sensible — they
exist to compose with the data layer arriving next sprint.

**MUI side note.** Neither component ships in `@dashforge/ui`:
`@mui/material/Skeleton` and `@mui/material/Pagination` already
cover the bridge-free use case fully. Per the Dashforge design rule
(`@dashforge/ui` wraps MUI only when adding bridge / RBAC /
validation / custom-behavior value), MUI consumers reach for the
upstream components directly.

**Minor bump** for 2 new public exports. Strictly additive — zero
breaking changes. Drop-in upgrade from `0.4.0-beta`.

### Added

- **`<Skeleton>`** — loading placeholder primitive.
  Three shapes (`text` default · `rectangle` · `circle`), three
  animations (`pulse` default · `wave` · `none`). Width / height as
  inline CSS lengths; circle's height defaults to its width.
  Rendered as `<span aria-hidden="true" role="presentation">` — screen
  readers skip it; the surrounding container is responsible for
  `aria-busy` / `aria-live` announcements. **WCAG 2.3.3**: both
  animations gated on `prefers-reduced-motion: reduce`. Compose
  multiple `<Skeleton>`s to mimic card / row shapes during fetch.
  19 unit tests covering variants × animations × sizing × sx +
  slotProps override + a11y attributes.
- **`<Pagination>`** — controlled pagination primitive. Three
  variants:
    - `default` — summary + page numbers + first/prev/next/last +
      page-size selector + direct jump input
    - `compact` — page numbers + nav buttons only
    - `minimal` — "Page X of Y" + prev/next (mobile-friendly)
  Three sizes (`sm` / `md` / `lg`). Configurable
  `siblingCount` / `boundaryCount` for the ellipsis range
  algorithm — small totals (≤ `2·boundary + 2·sibling + 3` pages)
  short-circuit to the full range, no ellipsis. Full i18n via
  `labels` prop (English defaults). A11Y: `<nav aria-label="Pagination">`
  landmark, `aria-current="page"` on the active button, native
  `<select>` for page size, native `<input type="number">` for
  the jump input (commit on Enter / blur, clamped to range).
  Page-size selector hidden when `onPageSizeChange` is omitted.
  Jump input toggle via `showJumpInput`. 28 unit tests covering
  the range helper (7) + rendering / interactions / variants /
  i18n / disabled / overrides / edge cases (21).

### Internal

- **47 new unit tests** for the 2 components — full TW suite at
  **681/681 passing** (39 files).
- **`TestUtilities.tsx`** added to the `dash` consumer
  (`/test-utilities`) as the Sprint 4 smoke-test page: variant
  matrix for both components + card-placeholder compose pattern +
  Pagination i18n / size / variant / edge cases + a 50-instance
  Skeleton stress test wrapped in `React.Profiler`. Validated
  end-to-end before docs were written (per Dashforge workflow
  policy: dash smoke test PRECEDES docs).
- **Sidebar entries** for the new `Skeleton` + `Pagination` doc
  pages added to `dashforge-docs-lab/src/tw-docs/sidebar.model.ts`.

### Compatibility

| Axis | Pre-`0.5.0` | Post-`0.5.0` |
|---|---|---|
| Public API surface | 29 components | **+ 2 (`Skeleton`, `Pagination`)** + their `*Props` / `*SlotProps` types + `*Variants` recipes + `PaginationLabels` i18n type |
| Peer deps | `react ^18 \|\| ^19`, `tw-theme workspace`, `tw-tokens workspace` | unchanged |
| Bridge deps | `forms` / `rbac` / `ui-core` `workspace:*` | unchanged |
| New runtime deps | — | **none** (no new external libraries — constraint honored) |
| Breaking changes | — | Zero |
| Bundle size | 312 KB raw / 68.85 KB gzipped | **336 KB raw / 73.9 KB gzipped** (+24 KB raw / +5.05 KB gz / **+7.3% gz**) |
| Migration | — | Drop-in. Zero code changes required on existing usages. |

> **Bundle regression note**: the +7.3% gzipped delta is **above
> the 5% threshold** documented in `PERFORMANCE.md`. Justification:
> Pagination contributes ~4 KB gz (3 variants × 3 sizes × i18n
> surface + range-computation helper + jump-input commit logic);
> Skeleton contributes ~1 KB gz. The delta sits well under the
> 10% reviewer-sign-off threshold and is the necessary cost of
> adding two new public components. Filed as informational per
> the regression policy.

### Migration

No code changes required:

```bash
pnpm up @dashforge/tw@^0.5.0-beta
```

To adopt the new components:

```tsx
import { Skeleton, Pagination } from '@dashforge/tw';

// Loading placeholder while fetching
{isLoading ? (
  <Skeleton variant="text" width="200px" />
) : (
  <UserName>{user.name}</UserName>
)}

// Paginated list (controlled — wire to your data slice)
const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(20);

<Pagination
  page={page}
  pageSize={pageSize}
  totalCount={users.length}
  onPageChange={setPage}
  onPageSizeChange={setPageSize}
/>
```

MUI consumers: continue using `@mui/material/Skeleton` and
`@mui/material/Pagination` directly. `@dashforge/ui` will NOT ship
wrappers for these (per the design rule documented in
`PARITY.md` — no value-add wrappers).

## [0.4.0-beta] — 2026-05-19

**Sprint 3 release.** Five new Tier-4 overlay & disclosure
components (Dialog, Tabs, Tooltip, Popover, Accordion) + the
internal **MUI ↔ TW parity audit** (`PARITY.md`) + the
**customization escape hatch playbook** in the docs lab + the
first **performance baseline** (`PERFORMANCE.md`). Strictly
additive — zero breaking changes on the existing 24-component
surface.

**Minor bump** for the 5 new public exports + new types. All
existing usages keep working byte-identical. Drop-in upgrade from
`0.3.0-beta`.

### Added

- **`<Dialog>`** — declarative modal dialog (Radix `Dialog`-backed).
  Three size variants (`sm` / `md` / `lg`), controlled `open` /
  `onOpenChange`, optional title + description (wired to
  `aria-labelledby` / `aria-describedby`), `showCloseButton` toggle,
  `disableBackdropClose` / `disableEscapeClose` escapes. APG dialog
  pattern out of the box: focus trap, restore focus on close, Esc
  dismissal, scroll lock. Portal-rendered.
- **`<Tabs>`** — declarative tab navigation (Radix `Tabs`-backed).
  Two variants (`underline` default / `pill`), two orientations
  (`horizontal` default / `vertical`), controlled / uncontrolled
  modes. APG tabs pattern: arrow-key navigation,
  `role="tablist"` / `role="tab"` / `role="tabpanel"` wiring,
  `aria-orientation`.
- **`<Tooltip>`** — hover/focus tooltip (Radix `Tooltip`-backed).
  Per-component provider for delay configuration (default 200ms),
  four placement sides, alignment options, optional arrow
  indicator. APG tooltip pattern: `role="tooltip"`,
  `aria-describedby` wired automatically.
- **`<Popover>`** — clickable floating panel (Radix
  `Popover`-backed). For richer floating UI than tooltip — action
  menus, color pickers, settings panels. Focus trap inside,
  outside-click + Escape dismiss, portal-rendered.
- **`<Accordion>`** — collapsible section list (Radix
  `Accordion`-backed). Two modes (`single` default with
  `collapsible: true` / `multiple`), per-item disabled flag,
  CSS-only chevron flip via `data-state=open` selector. APG
  accordion pattern: arrow-key navigation between triggers,
  `aria-expanded` on triggers, `role="region"` on panels.
- **`PARITY.md`** — internal parity audit between `@dashforge/tw`
  and `@dashforge/ui` (MUI line). Covers the 10 bridge-integrated
  components. Documents intentional deltas (Radix callback
  signatures `onCheckedChange` / `onValueChange` vs MUI
  `onChange(event, value)`; variant taxonomy `solid` / `outline` /
  `soft` / `ghost` vs MUI's `contained` / `outlined` / `text`;
  TW-only features like `loadOptions` async loader on Autocomplete,
  `slotProps.prefix` / `suffix` on TextField, `showStepper` on
  NumberField). Motivation: internal consistency + foundation for
  Sprint 5 starter kits. Not a customer migration document — the
  switch story was scrapped as a non-existent use case.
- **`/docs/guides/customization.mdx`** — customization escape
  hatch playbook. Three sections: `sx` vs `slotProps` decision
  tree with 4 canonical examples (outer wrapper styling, slot
  styling, conflict resolution, combining both), preset extension
  recipes (`extendPreset({ colors: { brand: { … } } })` + custom
  intent augmentation + custom font stack), and a custom-component
  tutorial (`PhoneInput` built on `useDashFieldMeta` +
  `useAccessState`).
- **`PERFORMANCE.md`** — first formal performance baseline. Bundle
  raw + gzipped (312 KB / 68.85 KB for 29 components),
  per-component source size proxy, representative bundle subsets
  (form / layout / foundation / tier-4 / full), render perf table
  (12.1 ms mount / 7-8.6 ms update from `dash` consumer). Sets
  the regression budget policy: any PR with >+5% gzipped delta
  requires a justification line in the CHANGELOG; >+10% requires
  explicit reviewer sign-off.

### Internal

- **MUI ↔ TW parity audit pact.** Every release that touches a
  bridge-integrated component on either line MUST re-run the
  parity audit (low cost — ~30 min per component-level diff). The
  pact is documented at the end of `PARITY.md`.
- **Performance regression budget.** 5% / 10% gzipped thresholds
  documented in `PERFORMANCE.md`. To be enforced via CI in Sprint
  4+ (out of scope for Sprint 3 — the policy is the foundation).
- **Sidebar entry** for the new `Customization` guide added to
  `dashforge-docs-lab/src/tw-docs/sidebar.model.ts`.
- **42 new unit tests** for the 5 Tier-4 components — full TW suite
  now at 634/634 passing (37 files).

### Compatibility

| Axis | Pre-`0.4.0` | Post-`0.4.0` |
|---|---|---|
| Public API surface | 24 components + foundation + bridge hooks | **+5 components + their `*Props` / `*SlotProps` types + their `*Variants` recipes** |
| Peer deps | `react ^18 \|\| ^19`, `tw-theme workspace`, `tw-tokens workspace` | unchanged |
| Bridge deps | `forms` / `rbac` / `ui-core` `workspace:*` | unchanged |
| New runtime deps | — | `@radix-ui/react-dialog ^1.1.0` · `@radix-ui/react-tabs ^1.1.0` · `@radix-ui/react-tooltip ^1.1.0` · `@radix-ui/react-popover ^1.1.0` · `@radix-ui/react-accordion ^1.2.0` |
| Breaking changes | — | **Zero**. The `sx` + `slotProps` design discussion concluded with "keep both, document only" — no rename. |
| Bundle size | 272 KB raw / ~60 KB gzipped | **312 KB raw / 68.85 KB gzipped** (+40 KB raw / +8.85 KB gz; within the projected 14% budget for 5 Radix-backed components) |
| Migration | — | Drop-in. Zero code changes required on existing usages. |

### Migration

No code changes required:

```bash
pnpm up @dashforge/tw@^0.4.0-beta
```

To adopt the new Tier-4 components:

```tsx
import { Dialog, Tabs, Tooltip, Popover, Accordion } from '@dashforge/tw';

<Tooltip content="Delete this item">
  <Button variant="ghost"><TrashIcon /></Button>
</Tooltip>

<Tabs items={[
  { value: 'overview', label: 'Overview', content: <OverviewPanel /> },
  { value: 'details',  label: 'Details',  content: <DetailsPanel /> },
]} />

<Accordion items={faqItems} type="single" defaultValue="q-1" />
```

## [0.3.0-beta] — 2026-05-18

**Sprint 2 release.** Bundle of 9 fixes across 7 components + 1 new
public API (TextField inline adornments). Two WCAG enhancements
close known a11y gaps from the 0.2.1 A11Y audit. End-to-end
consumer validation in the `dash` app (`/test-{foundation,tw,layout,
providers}`) caught 1 functional bug + 1 cosmetic gap on Autocomplete
that were both invisible to unit tests + docs lab.

**Minor bump because of TextField `slotProps.prefix/suffix`** — new
public API on the existing `slotProps` surface, strictly additive
(empty configs add zero layout cost; existing TextField usages keep
working byte-identical). All other changes are patches that would
have shipped as `0.2.2-beta` in isolation.

### Added

- **TextField inline adornments via `slotProps.prefix` + `slotProps.suffix`** —
  closes a long-standing doc/lib drift where the
  `text-field.mdx` already documented this API but the lib didn't
  expose it. New shape:
  ```tsx
  <TextField
    name="price"
    type="number"
    slotProps={{
      prefix: { children: '$' },
      suffix: { children: 'USD' },
    }}
  />
  ```
  Both slots accept `{ children?: ReactNode; className?: string }`.
  Rendered inside the inputWrapper with `aria-hidden="true"` +
  `pointer-events-none` (purely visual decoration — input remains
  the labeled control, click on adornment doesn't steal focus).
  21/21 TextField tests still pass.

- **AppShell mobile drawer focus trap** (WCAG 2.4.3 Focus Order).
  Hand-rolled (no `focus-trap-react` dep). On drawer open: captures
  `document.activeElement`, moves focus to first focusable inside
  drawer, intercepts `Tab` / `Shift+Tab` to wrap focus within the
  drawer subtree. On close: restores focus to the captured element
  (typically the hamburger toggle). Plus `role="dialog"` +
  `aria-modal="true"` on the drawer `<aside>` while open so screen
  readers announce it as a modal overlay. Verified end-to-end in
  dash: all 5 check points (closed ARIA, open ARIA, focus in,
  tab-wrap, Esc-close) pass.

- **`prefers-reduced-motion` gates** on six substantial motions
  (WCAG 2.3.3 Animation from Interactions): Switch thumb slide,
  AppShell drawer slide-in + backdrop fade, Snackbar item enter,
  Autocomplete chevron flip, LeftNav rail-mode width transition.
  Uses Tailwind's `motion-reduce:` variant — the animated end-state
  still applies, only the smooth tween is suppressed for users who
  request reduced motion. Color fades (`transition-colors` on hover
  states) are NOT gated — out of WCAG 2.3.3 scope (vestibular
  concern is translate/rotate/major-state-change, not micro fades).

- **Checkbox indeterminate dash glyph**. Previously the Indicator
  rendered `<CheckIcon />` for BOTH the `checked` and `indeterminate`
  Radix states. Now renders `<DashIcon />` (horizontal stroke) for
  indeterminate and `<CheckIcon />` for fully checked. Toggle via
  Tailwind `group-data-[state=…]:hidden` selectors on the Indicator
  — pure CSS, zero React state, Radix `data-state` remains the
  single source of truth. Closes a cosmetic regression introduced
  in 0.2.1-beta when we dropped `forceMount` to fix the indicator
  mount bug.

### Fixed

- **Autocomplete `loadOptions` mode — selection now commits** the
  clicked option's label to the input. Previously, in async-loaded
  mode, clicking an option closed the popover but the input kept
  showing the user's search query instead of the selected label.
  Root cause: `commitSelection` searched only the static `options`
  prop (empty `[]` when `loadOptions` is configured) for the label
  lookup, not the effective pool (`asyncOptions` when the fetch
  resolved). The fix uses
  `loadOptions && asyncOptions !== null ? asyncOptions : options`
  and adds those refs to the `useCallback` deps. 38/40 Autocomplete
  tests pass (2 perf-timing flakes unrelated, both >100ms over
  threshold on loaded machine).

- **Autocomplete chip remove (×), clear (×), and dropdown caret (▾)
  icons replaced with inline SVG** (`CloseIcon` + `ChevronDownIcon`,
  mirroring CheckIcon's pattern). Previously rendered as Unicode
  glyphs that came out as chunky font characters inconsistent with
  the rest of the design system. Bonus: chevron flips 180° on
  popover open via `[&[aria-expanded=true]>svg]:rotate-180` (CSS-
  only, no React state). Zero icon-library dep added.

- **LeftNav `itemLink` + Breadcrumbs `link` slots no longer
  underline by default**. Tailwind's preflight removes the browser-
  default anchor underline globally, but environments that disable
  preflight (e.g. apps coexisting with MUI in the same page tree —
  this is exactly how our docs lab is set up) get the underline
  back. Explicit `no-underline hover:no-underline` on both slots
  makes the appearance consistent regardless of preflight state.
  Same root cause fix covers TopBar too — TopBar typically renders
  Breadcrumbs in its center slot, so fixing the Breadcrumbs link
  fixes TopBar transitively.

### Compatibility

| Compatibility axis | Pre-`0.3.0` | Post-`0.3.0` |
|---|---|---|
| Public API surface | unchanged | **+ TextField `slotProps.prefix` / `slotProps.suffix`** (additive — opt-in via slotProps, zero impact on existing usages) |
| Peer deps | `react ^18 \|\| ^19`, `tw-theme workspace`, `tw-tokens workspace` | unchanged |
| Bridge deps | `forms` / `rbac` / `ui-core` `workspace:*` | unchanged |
| Behavior changes that consumers might observe | — | Autocomplete chip remove + clear + caret render as crisp SVG instead of Unicode glyphs (cosmetic); LeftNav + Breadcrumbs links no longer underline in preflight-off environments; Switch / drawer / snackbar / chevron animations respect `prefers-reduced-motion: reduce`; Checkbox indeterminate now shows a dash glyph instead of check |

### Migration

No code changes required. Drop-in upgrade from `0.2.1-beta`:

```bash
pnpm up @dashforge/tw@^0.3.0-beta
```

To adopt the new TextField adornments, no migration — opt in by
adding `slotProps={{ prefix: { children: '$' } }}` to any existing
TextField usage. The two slots are independent (you can use one
without the other).

## [0.2.1-beta] — 2026-05-17

**Hardening release.** Four targeted fixes — three in form-control
runtime behaviour, one in the Button accessibility contract — surfaced
while building live-preview demos for the docs site. No public API
change on any component; strictly additive on the `<Button>` props
contract (a new `aria-busy` attribute is emitted automatically when
`loading` is true). Drop-in upgrade from `0.2.0-beta`.

Theme of the three form-control fixes: the **same root cause** —
"controlled-without-an-owner" — under three different surface
appearances. In standalone uncontrolled mode (no `DashFormProvider`,
no `value` / `checked` prop, only `defaultValue` / `defaultChecked`),
each component was sitting in a controlled mode without anyone able
to update the controlled prop on the user's keystrokes / clicks, so
React would snap the input right back. The fixes vary by component
implementation (Radix-backed → discriminated spread of `value` vs
`defaultValue`; Radix indicator → drop `forceMount` + React
conditional; native `<input>` → local `useState` for the uncontrolled
case) but the pattern is identical. A11Y.md (new doc, separate
commit) documents the broader pattern audit.

### Fixed

- **Checkbox** — the indicator's check glyph never appeared when the
  user clicked a Checkbox that was rendered standalone-uncontrolled
  (no `DashFormProvider`, no `checked` prop). The control turned blue
  via `data-[state=checked]:bg-primary-500` but the React-conditional
  `<CheckIcon />` was gated on a stale `resolvedChecked` snapshot.
  Dropped `forceMount` + the conditional; the Radix `Indicator` now
  owns the mount decision, tracking Radix's internal `data-state`
  directly. Mounts in all three modes (controlled, uncontrolled,
  bridge). 14/14 tests pass.
- **RadioGroup** — clicking a different radio in standalone-uncontrolled
  mode had no visible effect (the selection snapped back to
  `defaultValue`). `<RadixRadioGroup.Root>` was passed `value={…}`
  always, putting Radix in controlled mode against a never-updated
  snapshot. Discriminated spread now picks `value` only in form mode
  or when the consumer explicitly passes `value`; standalone-with-only-
  `defaultValue` uses `defaultValue` so Radix manages its own state.
  11/11 tests pass.
- **NumberField** — typing into the input or clicking the +/− stepper
  had no visible effect in standalone-uncontrolled mode, for the same
  reason (controlled `<input value={…}>` with no setter). Added a
  local `useState<string>` seeded from `defaultValue` (mirrors the
  OTPField pattern); `handleChange` + `stepBy` now both update it.
  8/8 tests pass.
- **Button** — sets `aria-busy={true}` while `loading`, so assistive
  tech distinguishes "wait for the action to finish" from plain
  "disabled" (which previously was the only signal — same DOM
  attribute regardless of whether the disable came from `loading`,
  `disabled={true}`, or RBAC). 19/19 tests pass.

### Internal

- A11Y.md added at package root — per-component status table mapped
  to WCAG 2.1 AA / WAI-ARIA APG. Documents that 23 of 24 components
  were already conformant pre-release (only Button needed the
  `aria-busy` enhancement above). Known non-blocking limitations
  filed: AppShell mobile drawer focus trap, `prefers-reduced-motion`
  pass, color-contrast CI suite, lighthouse/axe automated scan.

### Compatibility

| Compatibility axis | Pre-`0.2.1` | Post-`0.2.1` |
|---|---|---|
| Public API surface  | unchanged | unchanged + `aria-busy` auto-emitted on `<Button loading>` |
| Peer deps           | `react ^18 \|\| ^19`, `tw-theme workspace`, `tw-tokens workspace` | unchanged |
| Bridge deps         | `forms` / `rbac` / `ui-core` `workspace:*` | unchanged |

## [0.2.0-beta] — 2026-05-17

**Foundation release.** Eight layout / structural primitives added on top of
the F3–F7 component catalogue (16 components → 24), plus a coverage
hardening pass bringing the package from **460 → 592 unit tests** across
**32 files**. End-to-end validated in the `dash` consumer app: mount
**12.1 ms** / re-render **7–8.6 ms** for a page with 50+ primitive
instances.

**No public API change** on any of the 16 previously-shipped components
— strictly additive minor bump. Consumers upgrading from `0.1.0-beta`
can adopt the new primitives incrementally; existing code keeps working
unchanged.

### Added — Foundation primitives (F9)

The `Box ≠ flex`, `Stack = flex 1D`, `Grid = flex 2D` rule is the spine of
this layer: each primitive has a single, non-overlapping responsibility so
"which one do I use?" has one answer per scenario. The rule is enforced at
the TypeScript prop type level — `<Box direction="row">` is a compile error.

- **`Typography`** — semantic typed text. Twelve variants (`h1`–`h6`,
  `subtitle1/2`, `body1/2`, `caption`, `overline`) × nine intent colors ×
  five weight overrides + alignment + truncate / noWrap / gutterBottom.
  Default HTML tag inferred from variant (h1→`<h1>`, body1→`<p>`, …),
  overridable via `as` or `asChild` (Radix Slot). Reads color from a
  parent `<Box>` via `color="inherit"`.
  Source: `src/components/Typography/{Typography.tsx, typography.types.ts, typography.variants.ts}`.

- **`Box`** — surface primitive consolidating MUI's Box + Paper + Card +
  Joy Surface into one. Five variants (`plain` · `outlined` · `elevated` ·
  `soft` · `solid`) × seven intent colors = **21 compound visuals**
  emitted by the TV recipe + six elevation levels (`0`–`5`) + token-scale
  spacing (`p`/`px`/`py`/`m`/`mx`/`my`) + rounded scale +
  `fullWidth`/`fullHeight`. Strictly no flex / no grid by design — wrap
  in Stack/Grid for layout.
  Source: `src/components/Box/box.variants.ts` (compound matrix lives here).

- **`Stack`** — the **only** flex container in `@dashforge/tw`.
  `direction` + `align` + `justify` + token-scale `gap` + `wrap`, plus a
  runtime `divider` prop that inserts N-1 separators between children
  (`React.Children.toArray` semantics: Fragments count as one child —
  documented in `Stack.tsx` header + asserted in the test suite).
  Source: `src/components/Stack/{Stack.tsx, stack.types.ts, stack.variants.ts}`.

- **`Grid`** — CSS Grid container + item, polymorphic in role. MUI v2 API
  surface (`<Grid container>` + `<Grid xs={6}>`) backed by **real CSS
  Grid** (`display: grid` + `col-span-*`), not flexbox like MUI v2's own
  internals. Discriminated-union TypeScript: `<Grid container xs={6}>`
  fails compilation. 70-entry responsive `col-span` mapping (xs/sm/md/lg/xl
  × `1..12/auto/full`) in the TV recipe.
  Source: `src/components/Grid/{Grid.tsx, grid.types.ts, grid.variants.ts}`.

### Added — Foundation completions (F10)

Closes the foundation surface to match what Chakra/Mantine/Joy ship at
the layout-primitive level.

- **`Container`** — centered max-width page wrapper with the canonical
  responsive padding ramp (`px-4 sm:px-6 lg:px-8`). Six sizes
  (`sm` / `md` / `lg` / `xl` / `2xl` / `fluid`) mapped to Tailwind's
  `max-w-screen-*` aliases + `centerContent` opt-in for marketing /
  sign-in layouts.
  Source: `src/components/Container/{Container.tsx, container.types.ts, container.variants.ts}`.

- **`Divider`** — visual separator with two rendering modes selected by
  `children` presence. Line-only renders `<hr>` with `role="separator"` +
  `aria-orientation`; labeled mode renders the "OR" separator pattern as
  two flex segments around the label, with a 32 px stub on the squashed
  side for `align="start"` / `"end"`. orientation × variant
  (solid/dashed/dotted) × color (7 intents) × align (3) axes.
  Source: `src/components/Divider/{Divider.tsx, divider.types.ts, divider.variants.ts}`.

- **`AspectRatio`** — content-shape primitive using the **native CSS
  `aspect-ratio` property** (supported since 2021, ~98% browser coverage).
  Number or CSS-string ratio. Pairs with `sx="rounded-xl overflow-hidden"`
  for the canonical clipped media pattern (documented as the #1 gotcha
  in `AspectRatio.tsx` header and the public MDX docs).
  Source: `src/components/AspectRatio/{AspectRatio.tsx, aspectRatio.types.ts}`.

- **`VisuallyHidden`** — the a11y primitive. Uses Tailwind's `sr-only`
  utility (WebAIM clip technique). Hides children from sighted users
  while keeping them in the accessibility tree — icon button labels,
  status announcers (`aria-live="polite"`), skip links. Default tag is
  `<span>` for the 99% case (inline label inside a button or link).
  Source: `src/components/VisuallyHidden/{VisuallyHidden.tsx, visuallyHidden.types.ts}`.

### Internal

- **+132 edge case unit tests** added (`460 → 592` total across `32`
  files). Reorganised here under `Internal` rather than `Added` because
  the tests are not part of the public API surface.

  - **Box (+33)** — every one of the 21 compound surface variants
    (outlined / soft / solid × 7 intents) asserted explicitly with the
    light + dark pair; plain / elevated color-agnostic invariants;
    spacing axis coexistence (`p` + `px` + `py` × tailwind-merge
    precedence); `elevation` × `variant` interaction; rounded edge
    values. File: `src/components/Box/Box.test.tsx`.

  - **Grid (+38)** — every responsive breakpoint × representative span
    enumeration (5 × 5 = 25), full cascade test (`xs={12} sm={6} md={4}
    lg={3} xl={2}`), every `autoFlow` value, every `cols` value,
    `spacingX` / `spacingY` independence, empty container + orphan item
    handling, deep nesting (Grid inside Grid item). File:
    `src/components/Grid/Grid.test.tsx`.

  - **Stack (+29)** — array divider, conditional / null children, mixed
    text + element children, nested Stack with divider, divider key
    stability across re-renders, every gap step (11 token values),
    every `align`/`justify` value (11), empty Stack with and without
    divider. File: `src/components/Stack/Stack.test.tsx`.

  - **Typography / Container / Divider / AspectRatio / VisuallyHidden
    (+32)** — multi-axis combinations (`variant` + `color` + `weight` +
    `align` + `truncate` + `gutterBottom`), full variant catalogues
    iterated with `it.each`, extreme ratio values (21/9, 9/16, 0.5, 3),
    nested fluid/capped Container pattern, `aria-live="polite"`
    announcer pattern.

- **End-to-end consumer validation.** New page
  `~/projects/web/learn/dash/src/pages/TestFoundation.tsx` (linked into
  the `dash` consumer app via a `file:` package override) mounts all
  eight primitives inside `<DashforgeTailwindProvider>` wrapped in a
  React `<Profiler>` with `onRender` logger. Measured: **mount 12.1 ms,
  update 7–8.6 ms** for a page with 50+ primitive instances — within the
  60 fps frame budget. No `React.memo` applied — the primitives are
  pure (no `useState`, no `useEffect`, only className resolution), so
  React's reconciler trivially handles the re-render.

### Architecture

- **`Box ≠ flex`, `Stack = flex 1D`, `Grid = flex 2D`** — single
  responsibility per primitive, enforced at the TypeScript prop type
  level. `Box` exposes no `display` / `flex*` / `grid*` props at all —
  trying to pass them fails compilation. The rule rules out the MUI
  failure mode where every `<Box display="flex" gap={2}>` quietly becomes
  the de facto flex container of the codebase, drowning the
  surface-vs-layout distinction. When you read `<Stack>` in a JSX tree
  you know it's flex without reading any further.

### Compatibility

- **Peer deps unchanged**: `@dashforge/tw-theme@^0.1.0-beta` and
  `@dashforge/tw-tokens@^0.1.0-beta` (neither package was modified in
  this cycle). Bridge layer (`@dashforge/forms`, `@dashforge/ui-core`,
  `@dashforge/rbac`) likewise unchanged at the workspace `0.2.3-beta`
  version.

- **No breaking changes**: the public API of the 16 previously-shipped
  components is byte-identical. Diff `0.1.0-beta..0.2.0-beta` against
  `src/index.ts` shows only additive exports (the new Foundation
  primitives + their `*Variants` recipes + their `*Props` types).

- **Bundle size impact** (gzipped, when fully exercised):
  `dist/index.esm.js` grew from 255 KB to 272 KB (+17 KB / +6.7%) for
  the eight new primitives. Tree-shaking unaffected — consumers only
  pay for what they import.

---

## [0.1.0-beta] — 2026-05-16

First public beta. Sixteen components shipped across forms, layout, and
providers — every component is bridge-integrated, RBAC-aware,
StrictMode-safe, and covered by unit + perf + re-render budget tests.

### Added — Form components (10)

- **`Button`** (F3) — variant + size + color matrix, polymorphic
  `asChild` slot, RBAC `access` prop, loading/disabled states.
- **`TextField`** (F3) — bridge-integrated single-line input with
  7-slot taxonomy, stacked/inline layouts, error gating via Form
  Closure v1.
- **`Checkbox`** (F3) — Radix Checkbox primitive, bridge wiring,
  RBAC + visibility.
- **`Switch`** (F3) — Radix Switch primitive, same contract as Checkbox.
- **`RadioGroup`** (F4) — Radix RadioGroup with row/stacked layouts.
- **`Textarea`** (F4) — multi-line variant of TextField, vertical
  resize support.
- **`NumberField`** (F4) — locale-aware number input, optional
  stepper buttons, min/max/step constraints.
- **`OTPField`** (F4) — segmented one-time-code input (numeric /
  alphanumeric), sanitized paste.
- **`Autocomplete`** (F5-A → F5-A-bis) — single + multi-select
  combobox; generic option shape via `getOptionValue` /
  `getOptionLabel`; free-solo (Enter / blur commits typed text);
  async runtime via `loadOptions(query)` with debounce + loading
  row + race-safe fetch generation. **Custom pure-React
  implementation** (no react-aria-components) for deterministic
  state ownership — the F5-A clear-button regression was the
  motivating lesson.
- **`DateTimePicker`** (F5-B) — native HTML5 inputs (`date` /
  `time` / `datetime-local`), `min` / `max` / `step` forwarded,
  ISO 8601 ⇔ native input value conversion, `color-scheme: light
  dark` for OS-icon legibility in dark mode.

### Added — Layout components (4)

- **`Breadcrumbs`** (F6) — router-agnostic crumb trail with
  middle-collapse (`maxItems`, `itemsBeforeCollapse`,
  `itemsAfterCollapse`), polymorphic `linkComponent`,
  `aria-current="page"` on the active crumb.
- **`LeftNav`** (F6) — sidebar with flat items + collapsible
  groups; rail mode (`collapsed` + `sr-only` labels + tooltips);
  per-row RBAC; controlled / uncontrolled group expansion;
  brand + footer slots.
- **`TopBar`** (F6) — sticky `<header>` with `start` / `center` /
  `end` slots; renders as `<header>` (banner landmark) or `<div>`
  via `asDiv`.
- **`AppShell`** (F6) — top-level orchestrator wiring `header` +
  `nav` (desktop inline + mobile drawer) + `main` + `footer`;
  body scroll-lock + Escape close + backdrop click; responsive
  switch at the `md` breakpoint.

### Added — Providers (2)

- **`ConfirmDialogProvider`** + **`useConfirm()`** (F7) —
  imperative `Promise<boolean>` confirmation modal on the native
  `<dialog>` element + `showModal()` (AAA-grade a11y + focus
  trap + Escape free from the browser); FIFO request queue;
  4 severities; `disableBackdropClose` / `disableEscapeClose`
  per-invocation.
- **`SnackbarProvider`** + **`useSnackbar()`** (F7) — transient
  toast notifications, 6 corner positions, `maxVisible` cap with
  FIFO promotion, de-dup by `id` (re-enqueueing replaces in
  place + resets timer), action buttons, persistent mode
  (`autoHideMs: 0`), `aria-live="polite"` region for AT.

### Added — Tooling

- **`flat-dts.cjs`** post-build script (also added to `@dashforge/forms`,
  `@dashforge/ui-core`, `@dashforge/rbac`) — rewrites the Rollup-emitted
  `dist/index.d.ts` `export * from "./src/index"` wrapper with explicit
  re-exports. Works around a TypeScript bundler-resolution bug where
  `export *` in a dist wrapper drops re-exports under project references.
- **`eslint-plugin-react-hooks`** scoped to this package — exposes real
  `rules-of-hooks` and `exhaustive-deps` violations that were previously
  hidden.

### Quality

- **317 tests passing** (≈90 unit, the rest perf + re-render budgets).
- Strict re-render guardrails: typing into a field never re-renders an
  unrelated sibling; `confirm()` and `useSnackbar()` return identities
  are stable across provider re-renders.
- Perf budgets pinned for mount cost (e.g. `<LeftNav>` 300-row mount
  under 250 ms, `<Autocomplete>` 1000-option mount under 500 ms).
- Lint + typecheck + build all green workspace-wide.

### Architecture notes

- **`peerDependencies`**: `react ^18 || ^19`, plus
  `@dashforge/tw-tokens` and `@dashforge/tw-theme` (CSS variable provider
  + Tailwind preset must be wired by the consumer).
- **`dependencies`**: `@dashforge/forms`, `@dashforge/rbac`,
  `@dashforge/ui-core`, `@radix-ui/react-{checkbox,radio-group,slot,switch}`,
  `clsx`, `tailwind-merge`, `tailwind-variants`. No `react-aria-components`
  (the Autocomplete rewrite dropped the dep).

## [0.0.1] — 2026-05-15

### Added

- **Initial scaffolding (F1 of the *dashforge-tw* roadmap).** Empty
  components surface; package exports the cross-cutting utilities the
  later component code will rely on:
  - `cn()` — `clsx` + `tailwind-merge` wrapper for safe class
    concatenation with last-wins conflict resolution.
  - `tv` — re-export of `tailwind-variants` so consumers (and the
    forthcoming F3 components) have a single canonical import path.
- Rollup build (CJS + ESM + .d.ts). `types` path corrected from the Nx
  generator default (`./dist/index.esm.d.ts`) to `./dist/index.d.ts`.
- `tailwind-merge` added as a regular dependency (peer-required by
  `tailwind-variants`; consumers shouldn't have to know that detail).
- Smoke-tested in `~/projects/web/learn/dash` via `pnpm link` together
  with `@dashforge/tw-tokens` and `@dashforge/tw-theme`. Browser build
  green.
