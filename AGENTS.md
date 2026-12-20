# Kimak agent notes

Headless, React-first, kernel plus thin adapter. Read this before adding a component. The detailed conventions (naming, comments, file layout per layer, tests, docs) are in [`docs/component-authoring.md`](docs/component-authoring.md). The component list and build order are in [`docs/roadmap-v1.md`](docs/roadmap-v1.md).

## Locked product decisions

- Kimak is headless. If a className, hex color, or theme token lands in `@kimak/core` or a `@kimak/headless-*` package, it is a bug. The one exception is visually-hidden styles on form `hiddenInput`.
- Look lives only in `@kimak/tailwind` (optional plugin). Hex, CSS variables, and component recipes are allowed there. They must target anatomy selectors, never leak into machines.
- The public styling API is `data-scope`, `data-slot`, and `data-state`. Treat those as semver. Look vocabulary is host data attributes, never machine props: visual size is `data-size` (`xs` | `sm` | `md` | `lg` | `icon-xs` | `icon-sm` | `icon` | `icon-lg`), button look is `data-variant` (`default` | `secondary` | `outline` | `ghost` | `destructive` | `link`), icon spacing is `data-icon="inline-start" | "inline-end"` on children. The value lists and the attrs helpers live in `@kimak/spec` (`<name>.look.ts`).
- React is the first adapter, not the source of behavior. State lives in `@kimak/core` machines. Adapters only bind `connect()`.
- V1 requires React, Vue, and Svelte parity. Every component ships in all three adapters and all three sugar packages in the same change. Build React first inside that change so its API leads, then port. A component is not done while one framework is missing.
- Build order follows the families in the roadmap: form, disclosure, overlay, menu, selection, feedback. A component that composes another (Accordion on Collapsible, Alert Dialog and Sheet on Dialog, Context Menu on Dropdown Menu) starts after the one it builds on. Command, Calendar, and Date Picker are post-V1.
- Overlay behavior lives in core. Overlays compose the platform utilities (`trackDismissableLayer`, `trackPosition`, `trackFocusScope`, `lockScroll`, `markOthersInert`, `onAnimationsFinished`) in a `track<Name>()` effect, and adapters only call it after mount while open (React `useLayoutEffect`, Vue `watchPostEffect`, Svelte `$effect` + `tick()`). Positioning is `computePosition` / `autoUpdate` in `@kimak/core` platform (flip + shift). Do not add floating-ui.
- No runtime dependencies beyond `@kimak/core` and `@kimak/spec`. Default look stays CSS. Do not add JS motion libraries to core, headless, or product sugar.
- Every part is a flat named export (`PopoverTrigger`). The namespace form (`Popover.Trigger`) is an alias. Docs and examples use the flat names, which also work from React Server Components.

## Package graph

`@kimak/spec` → `@kimak/core` → adapters (`@kimak/headless-react`, `@kimak/headless-vue`, `@kimak/headless-svelte`) → product sugar (`@kimak/ui-react`, `@kimak/ui-vue`, `@kimak/ui-svelte`)

`@kimak/spec` → `@kimak/tailwind` (optional look; `@plugin` in the consumer CSS)

Directories state the layer first, then the framework:

```
packages/spec
packages/core
packages/tailwind
packages/headless/react   → @kimak/headless-react
packages/headless/vue     → @kimak/headless-vue
packages/headless/svelte  → @kimak/headless-svelte
packages/ui/react         → @kimak/ui-react
packages/ui/vue           → @kimak/ui-vue
packages/ui/svelte        → @kimak/ui-svelte
packages/test-utils       → @kimak/test-utils (private, shared test helpers)
apps/docs                 → documentation site (Astro)
```

npm names use a hyphen (`@kimak/headless-react`) because a slash after the scope is a subpath, not a package.

- Spec is the source of truth for docs, types, machine prop splitting, and a11y tests. JSX is not.
- Core `connect(service, normalize)` yields props per part. Adapters pass a `NormalizeProps` map from `createNormalizer`.
- `connect()` emits a React-shaped DOM dialect (`onClick`, `htmlFor`, object `style`, callback `ref`). Remap in the adapter, not in the machine.
- React 19: `ref` is a prop. No `forwardRef`. Compound parts. `render` + `mergeProps` for composition (Base UI style, not Radix `asChild`). Vue and Svelte use adapter-local `as`. Composition APIs (`render`, `as`, snippets) are adapter-local and not a portable contract.
- React component and hook modules start with `"use client"`. `index.ts` files and pure helpers (attrs helpers, `mergeProps`) do not, so they stay callable from Server Components.
- `@kimak/tailwind` maps `anatomy.selector` to CSS. It must not depend on a framework.
- Product sugar uses one folder per component (`packages/ui/react/src/button/`, barrel `index.ts`). The look helper file is `button-attrs.ts`, which re-exports the helpers from `@kimak/spec`. No CVA.
- Button `loading` stays in the tab order (`aria-disabled` + `aria-busy`, no native `disabled`). `focusableWhenDisabled` does the same for `disabled`. Style a look-only link with `buttonAttrs()` on an `<a>`. Compose the machine onto a link with React `render={<a href />}` or Vue/Svelte `as="a"`; adapters omit native button attrs (`type`, `name`, `value`, `form`, `disabled`) on the anchor.
- Look-only components (Spinner, Button Group, Badge, Card, …) are anatomy + recipe + sugar. They have a spec with `kind: "look"` and no machine.
- A component `id` is the id of its root element (`<Checkbox id="terms">` renders `id="terms"`, so `<label for="terms">` reaches it). Every other part derives its id as `<id>:<part>`, and items as `createItemId(id, part, value)`. Override single parts with `ids`.
- Selection props: a component that only ever holds one value (Radio Group, Tabs) types `value` as `string`. A component that can hold several (Toggle Group, Accordion) has a `multiple` flag and its `value` is always a `string[]`. There is no `type="single" | "multiple"` prop.
- List components (Toggle Group is the reference) build on `platform/list-navigation.ts`, and every item subscribes to its own slice (`select<Pascal>ItemState`), so moving focus or selection re-renders the items involved, not the list. Each adapter proves it with a render-count test.
- Form controls (Checkbox is the reference) render a visually hidden native input next to the control, take part in submit, reset and validation through `trackCheckableInput()` / `setInputValue()`, and join a `Field` through `bindFieldControl()`.

## Build and tooling

- TypeScript packages build with `tsc` into one output file per module. Relative imports carry an explicit `.js` extension (`from "./button/index.js"`); `pnpm lint` fails without it. `@kimak/tailwind` is the only bundled package (tsup), because the plugin must be self-contained.
- Inside the workspace every `@kimak/*` import resolves to source (tsconfig `paths`, `vitest.shared.ts`). Tests and typecheck never need a build.
- Package `exports` and each package's `src/components.ts` barrel are generated. After adding or removing a component folder run `pnpm sync`. Do not edit those by hand.
- Commands: `pnpm lint`, `pnpm format`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm sync`, `pnpm smoke` (packs the packages and checks them as a consumer would), `pnpm check:docs-svelte` and `pnpm check:docs-vue` (type-check the docs examples that `astro check` skips), `pnpm dev` (docs).
- `pnpm test` runs two packages at a time (`turbo --concurrency=2`). Each package's vitest already uses every core; running all nine at once overloads the machine and tests fail on timeouts, not on logic.
- Code comments are in English. Every export has a TSDoc block.

## Adapter contract

The portable surface is `@kimak/spec` + `connect()`. An adapter must:

1. Bind `createService` to the framework's reactivity (React: `useSyncExternalStore`).
2. Pass `createNormalizer` (identity on React; remap keys on Vue/Svelte).
3. Render compound parts. Spec parts with `owner: "adapter"` are not emitted by `connect()`.
4. Keep look out of the adapter. No `className`, hex, or tokens except `visuallyHiddenStyle` on form `hiddenInput` (core).
5. Prove the adapter with spec keyboard / ARIA / `data-state` tests, not JSX snapshots.
6. Generate default ids with the framework's SSR-stable API so hydration keeps ARIA wiring intact: React `useId`, Vue `createKimakId()` (wraps `useId`, honors `app.config.idPrefix`), Svelte `$props.id()` (honors `idPrefix`). Never a module-level counter.

Every new component lands in React, Vue, and Svelte together. Follow the existing Button and Popover adapters. Do not add HTML or other adapters before V1.

## Adding a component

Follow `docs/component-authoring.md`. In short:

1. Spec, anatomy, parts, keyboard, ARIA, and look vocabulary in `@kimak/spec`.
2. Machine + `connect()` (+ `track<Name>()` effects) in `@kimak/core`. Type `*Api<T extends PropTypes>` so adapters substitute their prop types. Controllable props (`value` / `defaultValue` / `on*Change`) go through `resolveControllable` + `requestControllable`; mark them `controlled: true` in the spec.
3. Compound parts in `@kimak/headless-react`, then `@kimak/headless-vue` and `@kimak/headless-svelte`.
4. Keyboard / ARIA / `data-state` tests in all three adapters. No pixel snapshots of look.
5. A recipe in `@kimak/tailwind` that targets the anatomy selectors.
6. Product sugar in `@kimak/ui-react`, `@kimak/ui-vue`, and `@kimak/ui-svelte`. Do not put default trees in core.
7. A docs page in `apps/docs` with every example in all three frameworks. Docs chrome stays in `apps/docs`; component look lives in the plugin.
8. `pnpm sync`, then `pnpm lint`, `pnpm typecheck`, `pnpm test`.

## Exhaustive events

Switch over machine events with a `never` default so a new event fails typecheck until handled.
