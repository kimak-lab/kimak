# Component authoring guide

How to add or change a Kimak component. `AGENTS.md` holds the locked product decisions; this file holds the conventions that keep 39 components across three frameworks consistent. When the two disagree, `AGENTS.md` wins.

Reference implementations: **Button** (machine without state), **Popover** (machine with state, effects, presence, positioning), **Button Group** and **Spinner** (look-only). Copy their structure before inventing a new one.

## 1. Layers

```
@kimak/spec  →  @kimak/core  →  @kimak/headless-{react,vue,svelte}  →  @kimak/ui-{react,vue,svelte}
@kimak/spec  →  @kimak/tailwind
```

| Layer        | Owns                                                                         | Must not contain                  |
| ------------ | ---------------------------------------------------------------------------- | --------------------------------- |
| `spec`       | Anatomy, part / prop / event / keyboard / ARIA contracts, look vocabulary    | Behavior, framework code          |
| `core`       | State machine, `connect()`, DOM effects (`track*`), platform utilities       | Framework code, look, `className` |
| `headless-*` | Binding the machine to the framework, compound parts, composition (`render`) | State logic, look, default trees  |
| `ui-*`       | Product sugar: sensible defaults, look props, bundled parts                  | State logic, CSS                  |
| `tailwind`   | CSS recipes that target anatomy selectors                                    | Anything that imports a framework |

Every component ships in React, Vue, and Svelte in the same change. Build React first so its API leads, then port.

There are two kinds of component:

- **machine**: has a core machine and `connect()` (Checkbox, Dialog, Select).
- **look**: anatomy + recipe + sugar only (Badge, Card). It skips `core` and `headless-*`.

## 2. Naming

The component's kebab-case name (`toggle-group`) is used for its folder in every package, its `data-scope`, its spec `name`, and its docs slug.

| Thing                               | Convention                                                           | Example                                    |
| ----------------------------------- | -------------------------------------------------------------------- | ------------------------------------------ |
| Files                               | kebab-case, suffix states the role                                   | `popover.machine.ts`, `popover.connect.ts` |
| Spec constants                      | `<camel>Anatomy`, `<camel>Spec`, `<camel>Look`                       | `popoverAnatomy`                           |
| Spec types                          | `<Pascal>Props`, `<Pascal>Events`, `<Pascal>Part`                    | `PopoverProps`                             |
| Core types                          | `<Pascal>Context`, `<Pascal>Event`, `<Pascal>Service`, `<Pascal>Api` | `PopoverService`                           |
| Core functions                      | `create<Pascal>Machine`, `connect<Pascal>`, `track<Pascal>`          | `trackPopover`                             |
| Pure state readers                  | `is<Pascal><State>`, `get<Pascal><Thing>`, `select<Pascal><Thing>`   | `isPopoverOpen`                            |
| Machine events                      | `SCREAMING_SNAKE`. Verbs for intents, nouns for measurements         | `OPEN`, `POSITION`                         |
| Controllable props                  | `<x>`, `default<X>`, `on<X>Change`                                   | `open`, `defaultOpen`, `onOpenChange`      |
| Part components (all frameworks)    | `<Pascal><Part>`                                                     | `PopoverTrigger`                           |
| Part prop types                     | `<Pascal><Part>Props`                                                | `PopoverTriggerProps`                      |
| Look helpers                        | `<camel>Attrs` for the root, `<camel><Part>Attrs` for parts          | `buttonAttrs`, `cardHeaderAttrs`           |
| Module constants (primitive values) | `SCREAMING_SNAKE_CASE`                                               | `TABBABLE_SELECTOR`                        |
| CSS variables                       | `--kimak-<thing>`                                                    | `--kimak-anchor-width`                     |
| Keyframes                           | `kimak-<name>-<phase>`                                               | `kimak-popover-in`                         |

Names say what a value is, not how it is built. Prefer `open`, `disabled`, `checked` for state that mirrors a prop or attribute. Use `is` / `has` / `should` for functions and for derived locals where it reads better (`isTopLayer`, `shouldReturnFocus`). No single-letter names outside tiny callbacks. No abbreviations beyond the ones the DOM already uses (`ref`, `dir`, `attrs`, `props`).

Use the same prop names everywhere:

- Open state: `open`. Boolean form state: `checked`, `pressed`. Selection: `value` (string, or string array for multiple).
- `disabled`, `readOnly`, `required`, `invalid`, `name`, `form`, `orientation`, `dir`, `loop`.
- Overlays: `side`, `align`, `sideOffset`, `alignOffset`, `collisionPadding`, `closeOnEscape`, `closeOnInteractOutside`.

## 3. Comments and docs in code

Code comments are in English.

- Every exported function, type, constant, component, and prop has a TSDoc block. The first sentence states what it is or does. Write it for someone who has not read the implementation.
- Props with a default carry `@default`. Add `@param` / `@returns` only when the names and types do not already say it. Add `@example` to hooks and utilities that consumers call directly.
- Inline `//` comments explain **why**: a browser quirk, an accessibility requirement, an ordering constraint. Do not restate what the code does. No commented-out code.
- Spec `description` strings are shown in the docs. Write full sentences in the present tense.

```ts
/**
 * Keeps keyboard focus inside `container` while it is active.
 *
 * Focus moves to the first tabbable element on activation and returns to the
 * previously focused element on cleanup.
 *
 * @returns A cleanup function that releases the trap.
 */
export function trackFocusScope(container: HTMLElement, options: FocusScopeOptions = {}): () => void {
```

## 4. Spec (`packages/spec/src/<name>/`)

| File                  | Content                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `<name>.anatomy.ts`   | `createAnatomy("<name>", [...parts] as const)` and the `<Pascal>Part` type                  |
| `<name>.parts.ts`     | One `PartContract` per part: `tag`, `role`, `dataAttrs`, `dataStates`, `ariaAttrs`, `props` |
| `<name>.types.ts`     | `<Pascal>Props` (extends `CommonProps`) and `<Pascal>Events`, fully documented              |
| `<name>.a11y.ts`      | `<camel>Keyboard` (one `KeyBinding` per key) and `<camel>Aria` (plain-language rules)       |
| `<name>.look.ts`      | Only when the component has look props: value lists, `<camel>Look`, attrs helpers           |
| `<name>.spec.ts`      | The `ComponentSpec`, typed with `satisfies` so props and types cannot drift                 |
| `<name>.spec.test.ts` | `assertSpecIntegrity` from `@kimak/test-utils` plus the keyboard table as data              |
| `index.ts`            | The public surface of the folder                                                            |

Rules:

- The spec is the source of truth. Docs tables, machine prop splitting, and adapter tests read it. If something is true about the component and it is not in the spec, add it to the spec.
- Every `data-*` and `aria-*` attribute a part can emit is listed on that part. `connect()` tests assert the lists match exactly.
- Props that belong to a part (an item's `value`, a content's `forceMount`) go in that part's `props`, not in the root `props`.
- Look vocabulary (`variant`, `size`) lives in `<name>.look.ts`. It is never a machine prop.

## 5. Core (`packages/core/src/<name>/`)

| File                     | Content                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `<name>.types.ts`        | `<Pascal>Props` (spec props + events + core `CommonProps`), `<Pascal>Context`, `<Pascal>Event`, defaults |
| `<name>.machine.ts`      | `create<Pascal>Machine(props)`, the `<Pascal>Service` type, pure state readers                           |
| `<name>.connect.ts`      | `connect<Pascal>(service, normalize)` returning `<Pascal>Api<T>`                                         |
| `<name>.effects.ts`      | `track<Pascal>(service)`: DOM side effects. Only when the component needs them                           |
| `<name>.connect.test.ts` | Contract test against the spec, plus behavior through `connect()`                                        |
| `index.ts`               | The public surface of the folder                                                                         |

Machine rules:

- The reducer is `on(context, event, meta) => context`. Return the **same** context object when nothing changed, so subscribers are not notified.
- Switch over `event.type` with a `never` default. A new event must fail typecheck until it is handled.
- Controllable state goes through `resolveControllable` and `requestControllable` from `platform/controllable.ts`. Seed the uncontrolled value from `default<X>` once, in `context(initial)`.
- Context holds state only. No DOM nodes (use `service.refs`), no functions, no derived values that `connect()` can compute.
- No timers, listeners, or DOM reads in the reducer. Those belong in `track<Pascal>()`.

`connect()` rules:

- It reads one snapshot and returns plain props per part through `normalize.<tag>()`. It emits the React-shaped dialect (`onClick`, `htmlFor`, object `style`, callback `ref`); adapters remap.
- It does constant work up front. Anything proportional to the number of items happens inside the part getter that needs it (`getItemProps({ value })`).
- It never reads the DOM. Measurements arrive as events (`POSITION`) and live in context.
- Refs use `service.ref("<part>")` so the callback identity is stable across renders.
- Every part spreads `<camel>Anatomy.<part>.attrs()` first. Booleans use `dataIf()`. State uses `data-state` with the values listed in the spec.
- Ids come from `createIds(props.id, anatomy.parts)` merged with `props.ids`. An `aria-*` id reference is emitted only when the referenced element is rendered.
- Collection components export a pure `select<Pascal>ItemState(snapshot, value)`. Item props must depend only on that slice, so adapters can re-render a single item.

Effects rules (`track<Pascal>`):

- It runs after the parts are mounted, while the behavior is active (for example while open), and returns one cleanup function.
- Compose the platform utilities instead of adding document listeners by hand: `trackDismissableLayer`, `trackPosition`, `trackFocusScope`, `lockScroll`, `markOthersInert`, `createTypeahead`, `createHoverIntent`, `trackPointerDrag`, `createTimer`, `trackFormReset`.
- Listeners exist only while the behavior is active. Scroll and pointer-move work is batched per animation frame. Read layout, then write.
- Nothing touches `document` or `window` at module scope. Use `getOwnerDocument(props.getRootNode)`.

Platform (`packages/core/src/platform/`) is shared. A component may not change it. If a utility is missing or wrong, write a local helper in the component folder and report it.

## 6. Headless adapters (`packages/headless/<framework>/src/<name>/`)

Shared rules:

- An adapter binds; it does not decide. No state logic, no ARIA decisions, no `className`, no styles (the one exception is `visuallyHiddenStyle` from core on hidden form inputs).
- Split consumer props with `machinePropKeys(spec)`. Never keep a hand-written key list.
- The Root creates the service and provides it. Each part reads the service, subscribes, calls `connect()`, and merges the part props with the consumer's props (`mergeProps(partProps, consumerProps)`, consumer last).
- Parts used outside their Root throw `[kimak] <Pascal> parts must be wrapped in <Pascal>Root`.
- Default ids come from the framework's SSR-stable API (React `useId`, Vue `createKimakId()`, Svelte `$props.id()`).
- Presence parts (the ones listed in `spec.presence.parts`) accept `forceMount` and stay mounted until exit animations finish.
- Effects start after mount: React `useLayoutEffect`, Vue `watch(..., { flush: "post" })`, Svelte `$effect` + `tick()`.
- Composition is adapter-local: React `render` (element or function), Vue and Svelte `as`.
- Controllable props support the framework idiom: Vue `v-model:<prop>` (emit `update:<prop>`), Svelte `bind:<prop>`.
- Item parts of collection components subscribe to their own slice (`select<Pascal>ItemState`) so that moving the highlight re-renders two items, not the list.

Exports, in every framework:

- Flat named components: `PopoverRoot`, `PopoverTrigger`, `PopoverContent`, …
- A namespace object assembled from them: `Popover.Root`, `Popover.Trigger`, …
- The context hook `usePopover()`, the part prop types, and the anatomy re-exported from spec.

React specifics:

- React 19: `ref` is a prop, no `forwardRef`. Component and hook modules start with `"use client"`. `index.ts` files and pure helpers do not, so they stay usable from Server Components. The namespace object is assembled in `index.ts`.
- Relative imports carry the `.js` extension (`from "../merge-props.js"`). The packages are built file-per-module with `tsc`.

Vue specifics: plain `.ts` with `defineComponent` and `h()`, `inheritAttrs: false`, machine props declared explicitly with `PropType`, component `name: "Kimak<Pascal><Part>"`.

Svelte specifics: one `.svelte` file per part, runes mode, `ref` callbacks travel as attachments, test fixtures live in `__fixtures__/`.

## 7. Product sugar (`packages/ui/<framework>/src/<name>/`)

- Sugar makes the common case one import and a few tags. It may bundle parts (`PopoverContent` = portal + positioner + content), set defaults, and add look props that write `data-*` through the spec's attrs helper.
- The API is flat named components in the shadcn shape: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverTitle`. The root component also carries the parts as static members (`Popover.Trigger`) for client-side use.
- `<name>-attrs.ts` re-exports the attrs helpers and value lists from `@kimak/spec`. It has no `"use client"` directive.
- No machines, no CSS, no `className` defaults. Look comes from the Tailwind plugin through the anatomy attributes.
- Every sugar component accepts the host element's attributes and forwards them.

## 8. Tailwind recipes (`packages/tailwind/src/recipes/<name>.recipe.ts`)

- Export `<camel>Recipe(): CssInJs`. Select parts through `anatomy.<part>.selector`, states through `[data-state="…"]` and boolean data attributes. Never select on tag names or class names of the component itself.
- Use the tokens from `theme.ts` (`tokens.primary`, `focusRing()`, `mix()`). No hex values outside `theme.css`.
- Variant and size loops read the value lists from the spec's `<name>.look.ts`.
- Motion is CSS only, inside `@media (prefers-reduced-motion: no-preference)`. Enter animations key off `[data-state="open"]`, exit animations off `[data-state="closed"]`.
- Use logical properties (`margin-inline-start`, `border-start-start-radius`) so RTL works without overrides.
- Focus is visible on every interactive part (`:focus-visible` + `focusRing()`).
- Each recipe has a unit test that asserts its selectors; the plugin test compiles all recipes once.

## 9. Tests

Tests prove behavior through the public surface. No snapshots of markup or look.

| Layer        | Required                                                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| spec         | Spec integrity: parts match the anatomy, every `data-state` part lists its states                                                                           |
| core         | Every machine part emits exactly the spec's `data-*` and `aria-*`; controlled and uncontrolled flows; each event                                            |
| headless × 3 | One test per `spec.keyboard` row (`it.each`), ARIA wiring, `data-state`, focus management, controlled idiom, `render` / `as`, form integration, `axe` check |
| ui × 3       | The bundled defaults (portal, look attrs), forwarding of host attributes                                                                                    |
| tailwind     | Anatomy and state selectors are present                                                                                                                     |

The same scenarios run in all three adapters, with the same test names, so a gap in one framework is visible. Use `press(user, binding)` and `expectNoAxeViolations()` from `@kimak/test-utils`.

## 10. Docs (`apps/docs`)

Each component has:

- `src/content/docs/components/<name>.mdx` with frontmatter `title`, `description`, `group`, `order`.
- `src/components/demos/<Pascal>Demo.astro`, which imports the three preview entry points statically.
- `src/demos/<name>/{react,vue,svelte}/<example>.{tsx,vue,svelte}`: one file per example per framework. The file is both the live preview and the code shown, so it must be complete, minimal, and copy-paste ready. No layout wrappers, no docs-only helpers.

Page structure, in this order:

1. One-sentence description and the main demo.
2. **Features**: 3 to 6 bullets of what the component handles for you.
3. **Installation**: the package tabs.
4. **Anatomy**: the import line and the parts as a nested tree.
5. **Usage**: the smallest useful example, with one paragraph on what each part does.
6. **Examples**: one `###` per example, each with a sentence that says when to use it.
7. **Styling**: selectors, `data-state` values, and CSS variables.
8. **Accessibility**: the keyboard table from the spec, the ARIA notes, and how to label the component.
9. **API reference**: generated from the spec, one table per part.

Writing rules: short sentences, one idea per paragraph, present tense, second person. Say what the reader can do, then how. Use the same terms as the spec. Examples use the flat named components (`PopoverTrigger`).

## 11. Performance

- No runtime dependencies beyond `@kimak/core` and `@kimak/spec`. No motion libraries.
- Each component is its own entry (`@kimak/ui-react/popover`). Importing one component must not pull in another unless it composes it.
- Overlays do nothing while closed: no listeners, no observers, content not mounted.
- Item parts subscribe to their own slice. Never make every item depend on the whole snapshot.
- Ref callbacks and context values are stable across renders.
- Measure in animation frames, compare before sending (`samePosition`), and skip the event when nothing changed.
- Recipes are static CSS. No style objects are computed at runtime except positioning and measured sizes exposed as CSS variables.

## 12. Accessibility

- Follow the WAI-ARIA Authoring Practices pattern for the component. Where Base UI, Radix, and React Aria agree on a behavior, match it.
- Use the native element when one exists (`button`, `input`, `label`, `a`).
- Everything works from the keyboard. Every key is listed in the spec.
- Focus goes somewhere sensible when an overlay opens and returns when it closes.
- Disabled items are skipped by keyboard navigation and marked with `aria-disabled` or native `disabled` plus `data-disabled`.
- Respect `dir`: arrow keys and `start` / `end` alignment mirror in RTL.
- Never remove the focus outline without replacing it.

## 13. Definition of done

- [ ] Spec, anatomy, parts, keyboard, ARIA, and (if any) look vocabulary in `@kimak/spec`.
- [ ] Machine, `connect()`, and effects in `@kimak/core` (machine components).
- [ ] Compound parts in all three headless adapters, with flat exports and a namespace.
- [ ] Recipe in `@kimak/tailwind`, light and dark, RTL-safe, reduced-motion-safe.
- [ ] Sugar in all three `ui-*` packages.
- [ ] Tests at every layer, same scenarios in all three adapters, all passing.
- [ ] Docs page with every section, and each example in all three frameworks.
- [ ] TSDoc on every export. `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test` pass.
- [ ] A changeset.

## 14. Working in parallel

Several people or agents may build components at the same time. To keep that safe:

- Create files only inside your component's folders (listed in sections 4 to 10).
- Do not edit shared files: any `package.json`, root `index.ts` barrels, `platform/**`, adapter primitives, config files, `AGENTS.md`, this guide. Exports and barrels are generated by `pnpm sync` (`scripts/sync-exports.mjs`).
- Do not run `build`. Tests and typecheck resolve workspace packages from source.
- Run only your own tests while you work: `pnpm --filter <package> exec vitest run src/<name>`.
- Report what you could not do inside those limits (a missing platform utility, a primitive that needs a new option) instead of working around it silently.
