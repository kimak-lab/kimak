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
| Computed ARIA of a look-only part   | `<camel>AriaAttrs` (`<camel>Aria` is the list of ARIA notes)         | `separatorAriaAttrs`                       |
| Module constants (primitive values) | `SCREAMING_SNAKE_CASE`                                               | `TABBABLE_SELECTOR`                        |
| CSS variables                       | `--kimak-<thing>`                                                    | `--kimak-anchor-width`                     |
| Keyframes                           | `kimak-<name>-<phase>`                                               | `kimak-popover-in`                         |

Names say what a value is, not how it is built. Prefer `open`, `disabled`, `checked` for state that mirrors a prop or attribute. Use `is` / `has` / `should` for functions and for derived locals where it reads better (`isTopLayer`, `shouldReturnFocus`). No single-letter names outside tiny callbacks. No abbreviations beyond the ones the DOM already uses (`ref`, `dir`, `attrs`, `props`).

Use the same prop names everywhere:

- Open state: `open`. Boolean form state: `checked`, `pressed`. Selection: `value`.
- A component that only ever holds one value (Radio Group, Tabs) types `value` as `string`. A component that can hold several (Toggle Group, Accordion) has a `multiple` flag (`boolean`, default `false`) and its `value` is always a `string[]`, in both modes: the prop type never depends on another prop, and `v-model` / `bind:` get one type. There is no `type="single" | "multiple"` prop.
- `disabled`, `readOnly`, `required`, `invalid`, `name`, `form`, `orientation`, `dir`, `loop`.
- Overlays: `side`, `align`, `sideOffset`, `alignOffset`, `collisionPadding`, `closeOnEscape`, `closeOnInteractOutside`.

## 3. Comments and docs in code

Code comments are in English.

- Every exported function, type, constant, component, and prop has a TSDoc block. The first sentence states what it is or does. Write it for someone who has not read the implementation.
- Props with a default carry `@default`. Add `@param` / `@returns` only when the names and types do not already say it. Add `@example` to hooks and utilities that consumers call directly.
- Inline `//` comments explain **why**: a browser quirk, an accessibility requirement, an ordering constraint. Do not restate what the code does. No commented-out code.
- Spec prose (`description`, keyboard `when` / `then`, ARIA notes, CSS variable descriptions) is shown in the docs. Write full sentences in the present tense, for every framework: say `for`, not `htmlFor`. Mark code with backticks (`` `ids.root` ``); the docs render those spans, and bare `aria-*` / `data-*` / `role=…` tokens, as code.
- A spec `default` is written without quotes, whatever its type (`default: "md"`, `default: "false"`, `default: "8"`). The docs add the quotes of a string default.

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
| `<name>.spec.test.ts` | `assertSpecIntegrity` from `src/testing/spec-integrity.ts` plus the keyboard table as data  |
| `index.ts`            | The public surface of the folder                                                            |

Rules:

- The spec is the source of truth. Docs tables, machine prop splitting, and adapter tests read it. If something is true about the component and it is not in the spec, add it to the spec.
- Every `data-*` and `aria-*` attribute a part can emit is listed on that part. The keyboard table has one row per key and part; when Tab has a row on a part, Shift+Tab has its own row there too. `connect()` tests (`expectConnectContract` from `@kimak/test-utils`) assert that the `data-*` list matches exactly and that every listed `aria-*` is emitted. `dataAttrs` holds what `connect()` emits; attributes that sugar writes from look props (`data-variant`, `data-orientation`) are described by `look`, not by `dataAttrs`. For a look-only part `dataAttrs` is therefore usually empty.
- Props that belong to a part (an item's `value`, a content's `forceMount`) go in that part's `props`, not in the root `props`.
- Look vocabulary (`variant`, `size`) lives in `<name>.look.ts`. It is never a machine prop.
- `orientation` is a machine prop when it changes behavior (which arrow keys move focus): `connect()` then emits `data-orientation` and the part lists it in `dataAttrs`. When it only changes the look, or only an ARIA attribute that sugar can compute (Separator), it is a look prop.
- A list of values for a prop that is not a look prop (an alert's `role`) is exported from `<name>.types.ts` next to its type (`alertRoles`, `AlertRole`).
- A boolean look state of a secondary part (a selected table row, the active pagination link) is a prop of that part, and its attrs helper takes it as an option (`tableRowAttrs({ selected })`). `LookContract` only describes string values.
- A prop appears in one place. `spec.look` holds the root's look props, including one that also drives semantics (a separator's `orientation`): the docs list look props next to `spec.props`, so listing it in both would show it twice. A look prop of a secondary part goes in that part's `props`, and its attrs helper uses a look record private to the look file.
- Look-only components (`kind: "look"`) skip what they do not need: no `<name>.types.ts` when the component has no props beyond its look props, and their props type does not extend `CommonProps` (`id` and `dir` only mean something to a machine).
- `PartContract.role` is a fixed role. When the role depends on props (a separator is `none` or `separator`), leave it unset and state the rule in the part's `description` and in the ARIA notes.
- Top-level factory calls are marked pure so bundlers can drop the ones an app does not use: `export const badgeAnatomy = /* @__PURE__ */ createAnatomy(…)`, `export const badgeAttrs = /* @__PURE__ */ createPartAttrs(…)`.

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
- A reducer cannot run an effect, so it records what an effect must act on. When a user action needs DOM work that a programmatic change does not (a checkbox reports a user toggle to its form, but not a controlled change or a reset), the reducer stores a fresh object in context (`lastToggle: { checked }`), and `track<Pascal>()` reacts when that object changes.

`connect()` rules:

- It reads one snapshot and returns plain props per part through `normalize.<tag>()`. It emits the React-shaped dialect (`onClick`, `htmlFor`, object `style`, callback `ref`); adapters remap.
- It does constant work up front. Anything proportional to the number of items happens inside the part getter that needs it (`getItemProps({ value })`).
- It never reads the DOM while it builds props. Measurements arrive as events (`POSITION`) and live in context. Event handlers may read the DOM: a list reads its items inside a key handler, because the DOM is the source of truth for their order. A handler reads live props from `service.getSnapshot()`, not from the snapshot `connect()` was called with, so an item that did not re-render still acts on current props.
- Refs use `service.ref("<part>")` so the callback identity is stable across renders.
- Every part spreads `<camel>Anatomy.<part>.attrs()` first. Booleans use `dataIf()`. State uses `data-state` with the values listed in the spec.
- Ids come from `createIds(props.id, anatomy.parts)` merged with `props.ids`. The `root` part's id is the `id` prop itself, so `<Checkbox id="terms">` renders `id="terms"` and a `<label for="terms">` reaches it; every other part gets `<id>:<part>`. An `aria-*` id reference is emitted only when the referenced element is rendered.
- Collection components export a pure `select<Pascal>ItemState(snapshot, value)`. Item props must depend only on that slice, so adapters can re-render a single item.
- `get<Part>Props({ value })` computes its state by calling `select<Pascal>ItemState(snapshot, value)` itself, so item props cannot depend on anything outside the slice.

List components (Toggle Group is the reference; read `toggle-group.connect.ts` before writing another one) build on `platform/list-navigation.ts`:

- Items emit `data-value`, and the DOM is the source of truth for their order. Read them inside handlers with `queryListItems(service.refs.root, <camel>Anatomy.item.selector, { rootSelector: <camel>Anatomy.root.selector })`, so disabled items and the items of a nested list of the same component are left out.
- A key press becomes a move with `getListMove(event, { orientation, dir })`, which ignores keys held with a modifier. Call `preventDefault()` only when it returns a move. A roving-tabindex list then focuses `getNextListItem(items, event.currentTarget, move, { loop })`; the `focus` event that follows updates the machine, so there are no "move" events. A list that keeps DOM focus on one element (`aria-activedescendant`: Select, Combobox) uses the value form, `getNextListValue()`, with `findListItem()` and `scrollListItemIntoView()`.
- A roving-tabindex list keeps the tab stop as `focusedValue` in context. The item's `onFocus` sets it, and the item's `onBlur` clears it when `relatedTarget` is outside `service.refs.root`. Use the item's `onBlur`, not the root's: `blur` and `focus` bubble only in React. While `focusedValue` is `null`, the root has `tabIndex=0`, and its `onFocus` (only when `event.target === event.currentTarget`) forwards focus to `getListEntryItem(items, isActive)`: the active item, else the first enabled one. The tab stop is therefore right in server-rendered HTML, with no DOM read at render time.
- An item's `onClick` focuses it (`event.currentTarget.focus()`): Safari does not focus a button on click, and the clicked item must become the tab stop.
- Each item takes the ref `service.ref(`item:${value}`, (rendered) => service.send({ type: "ITEM_RENDERED", value, rendered }))`. A focused item that is removed fires no `blur`; this report returns the tab stop to the root. The kernel forgets the ref once its node is gone, so the names do not pile up.

Effects rules (`track<Pascal>`):

- It runs after the parts are mounted, while the behavior is active (for example while open), and returns one cleanup function.
- Compose the platform utilities instead of adding document listeners by hand: `trackDismissableLayer`, `trackPosition`, `trackFocusScope`, `lockScroll`, `markOthersInert`, `createTypeahead`, `createHoverIntent`, `trackPointerDrag`, `createTimer`, `trackFormReset`.
- Listeners exist only while the behavior is active. Scroll and pointer-move work is batched per animation frame. Read layout, then write.
- Nothing touches `document` or `window` at module scope. Use `getOwnerDocument(props.getRootNode)`.

A component may add files beyond the table when it needs them, with a suffix that states the role (`field.control.ts` holds what other controls use to join a field).

Form controls with their own machine take part in forms the same way everywhere (Checkbox is the reference; read `checkbox.connect.ts` and `checkbox.effects.ts` before writing another one):

- The part that owns the value renders a visually hidden native input as its next sibling, never inside a button, and without an `id`, so a wrapping `<label>` and `<label for>` both activate the control and not the input. The adapter's Root renders that input itself; it is not a separate component, and consumers reach it through a `hiddenInputProps` prop.
- `connect()` emits the input's `type`, `name`, `value`, `form`, `required`, `disabled`, its initial state, `tabIndex: -1`, `aria-hidden`, and `visuallyHiddenStyle`. For a checkbox-like control that is `getHiddenCheckableInputProps()` from `platform/form.ts`, spread after the part's anatomy attrs. The framework never controls the input's state; `track<Pascal>()` owns it.
- For a checkbox-like control (checkbox, switch, radio) `track<Pascal>()` is a thin wrapper around `trackCheckableInput()` from `platform/form.ts`; do not copy its logic. In general, `track<Pascal>()` mirrors the state onto the input, reports user changes with `setInputChecked` / `setInputValue` (so native `change` listeners and form libraries see them), restores the initial state on form reset (`trackFormReset`), and forwards focus from the input to the control when native validation focuses it.
- `readOnly` means: still focusable, submitted, and validated, but user changes are ignored. Programmatic changes and form reset still apply.
- A control made of items (Radio Group, Slider) renders one hidden input per item or thumb: `connect()` registers each one with `service.ref(`hiddenInput:${key}`)`, and a single `track<Pascal>()` effect, started by the Root, mirrors and reports all of them from `service.refs`, so items added later are covered.

They also join a `Field` the same way everywhere: the control accepts `disabled`, `invalid`, `required`, and `readOnly` as machine props, its `connect()` emits `aria-invalid` and the four state data attributes (`getFieldStateAttrs()`) on its own element, and each adapter's Root calls the field hook (`useFieldControl()`) and `bindFieldControl(field, machineProps, { part })` before creating the service. Checkbox is the reference.

Platform (`packages/core/src/platform/`) is shared. A component may not change it. If a utility is missing or wrong, write a local helper in the component folder and report it.

## 6. Headless adapters (`packages/headless/<framework>/src/<name>/`)

Shared rules:

- An adapter binds; it does not decide. No state logic, no ARIA decisions, no `className`, no styles (the one exception is `visuallyHiddenStyle` from core on hidden form inputs).
- Split consumer props with `machinePropKeys(spec)`. Never keep a hand-written key list.
- The Root creates the service and provides it. Each part reads the service, subscribes, calls `connect()`, and merges the part props with the consumer's props (`mergeProps(partProps, consumerProps)`, consumer last).
- Parts used outside their Root throw `[kimak] <Pascal> parts must be wrapped in <Pascal>Root`.
- Default ids come from the framework's SSR-stable API (React `useId`, Vue `createKimakId()`, Svelte `$props.id()`).
- Presence parts (the ones listed in `spec.presence.parts`) accept `forceMount` and stay mounted until exit animations finish.
- A presence part that `forceMount` keeps in the DOM while it is inactive must be hidden some other way (a tab panel gets `hidden`). That rule lives in core: the adapter passes the part prop to the getter (`getContentProps({ value, forceMount })`), and core emits `hidden` only while the part is inactive and force-mounted, so a part without `forceMount` can still play its exit animation.
- A Root subscribes to what its props are built from. A Root whose props depend only on the props it receives (Tabs: id, dir, orientation) does not subscribe to the snapshot at all, so it never re-renders on selection or focus.
- Effects start after mount, never during setup or on the server: React `useLayoutEffect` (through `useTrackWhile` for effects tied to a state), Vue `watchPostEffect` (through `useTrackWhile`; a `watch` with `immediate: true` calls back during `setup()` and during SSR, whatever its `flush`), Svelte `$effect` + `tick()`.
- Most effects of a presence part key off the open state, so they stop when the exit starts. An effect that the exit animation still needs keys off the part's mounted state instead: the content-size effect of Collapsible and Accordion (`trackCollapsibleContent`) runs while the content element is in the DOM, is not restarted when the open state changes (it watches `data-state` itself), and gets `suppressInitialAnimation` only for content that was open on its first render and has not changed since. The adapter tracks that in plain, non-reactive variables.
- Composition is adapter-local: React `render` (element or function), Vue and Svelte `as`.
- Controllable props support the framework idiom: Vue `v-model:<prop>` (emit `update:<prop>`), Svelte `bind:<prop>`.
- Item parts of collection components subscribe to their own slice (`select<Pascal>ItemState`) so that moving the highlight re-renders two items, not the list.
- A part that subscribes to a slice must still see everything its props are built from. When the part's props also depend on machine props that are not in the slice (ids from `id` / `ids`), subscribe to those as a second, small slice instead of to the whole snapshot (see the Slider root and track).
- An item that contains parts (a radio item and its indicator) shares its `{ value, disabled }` with them through an item-level context, local to the component in each adapter, so the inner part can read the item's slice. The inner part throws `[kimak] <Pascal><Part> must be wrapped in <Pascal>Item` outside an item.

Exports, in every framework:

- Flat named components: `PopoverRoot`, `PopoverTrigger`, `PopoverContent`, …
- A namespace object assembled from them: `Popover.Root`, `Popover.Trigger`, …
- The context hook `usePopover()`, the part prop types, and the anatomy re-exported from spec.

React specifics:

- React 19: `ref` is a prop, no `forwardRef`. Component and hook modules start with `"use client"`. `index.ts` files and pure helpers (`normalize-props.ts`, `render-element.ts`) do not, so they stay usable from Server Components.
- Each part is a named function (`export function PopoverTrigger`) in `<name>.tsx`. The component's `index.ts` re-exports the flat names and builds the namespace from them (`export const Popover = { Root: PopoverRoot, … }`); never `Object.assign` parts onto a function in the client module, or `Popover.Trigger` is `undefined` in a Server Component.
- Context: `const [PopoverServiceContext, usePopoverService] = createServiceContext<PopoverService>("Popover")` (`src/create-service-context.ts`). The Root provides the service only (`<PopoverServiceContext value={service}>`), never an object built in render.
- The Root calls `useMachine(create<Pascal>Machine, { ...machineProps, dir, id: id ?? useId() })`. It pushes props during render and calls `service.flush()` after each commit (once the passive effects have run, so parts that already rendered with the new props do not render twice), so memoized parts see controlled props. The service notifies only for a change that can alter what parts render: new callback identities and shallowly equal inline objects (`ids`) notify no one. A Root that renders DOM also calls `useSnapshot(service)`; a Root that renders none does not subscribe.
- Each part: `const service = use<Pascal>Service(); useSnapshot(service); const api = connect<Pascal>(service, normalizeProps);` (wrap the first three in a local `use<Pascal>Api(service)`), then `useMergedProps(api.get<Part>Props(), props)` and `<Primitive.<tag> render={render} {...partProps} />`. `useMergedProps` (`src/use-merged-props.ts`) is core `mergeProps` with a memoized composed `ref`, so refs are not re-attached on every render. Its third argument holds props the adapter adds (a presence `ref`, a field binding's attributes) and is merged before the consumer's props, so the consumer still wins; do not spread `mergeProps(...)` straight into a part that has a `ref`.
- Item parts of collections use `useSelector(service, selector)` instead of `useSnapshot`, then call `connect()`. Memoize the selector on the item's value (`useCallback((snapshot) => select<Pascal>ItemState(snapshot, value), [value])`); an inline selector is a new function on every render.
- Presence parts: `const presence = usePresence(api.open, { forceMount })`, `useMergedProps(api.get<Part>Props(), props, { ref: presence.ref })`, then `if (!presence.mounted) return null` before rendering `Primitive.<tag>`. Effects use `useTrackWhile(api.open, service, track<Pascal>)` (`src/use-track-while.ts`), which stops them in the layout phase of the closing commit; a plain `useLayoutEffect` cleanup would run before React restores focus to the previously focused element and undo the focus return while the part is still mounted for its exit.
- `Primitive.<tag>` works for any intrinsic element and is a component, so it can follow an early `return null`; `useRender` is the hook form for parts that always render.
- Sugar roots that carry static members are a sugar-local wrapper (`export function Popover(props) { return <PopoverRoot {...props} /> }`) with expando members (`Popover.Trigger = PopoverTrigger`) in the `"use client"` module; never mutate a headless export. Sugar re-exports the headless parts it does not change from the component's `index.ts` and imports parts from the subpath (`@kimak/headless-react/popover`).
- Relative imports carry the `.js` extension (`from "../use-machine.js"`). The packages are built file-per-module with `tsc`.

Vue specifics: plain `.ts` with `defineComponent` and `h()`, `inheritAttrs: false`, machine props declared explicitly with `PropType`, component `name: "Kimak<Pascal><Part>"`.

- Shared part helpers live in `src/part.ts`: `optionalBoolean` (a boolean prop that stays `undefined` when absent), `asProp<Tag>()`, `partProps` / `presencePartProps` to spread into `props`, the `PartProps` / `PresencePartProps` types that `<Pascal><Part>Props` extend, and `createPartContext<T>("<Pascal>")`, which returns `[provide, use]` and throws the "wrapped in `<Pascal>Root`" error.
- The Root passes `splitProps(props, machinePropKeys(spec))[0]` to `useMachine`, with `id: props.id ?? createKimakId()` and `dir: dir()` from `const dir = useDirection(() => props.dir)`. `useDirection` returns a getter; call it inside `getProps` so a `dir` change reaches the machine. A test asserts the declared props cover `machinePropKeys(spec)`.
- `useMachine` returns one plain service: its `getSnapshot()` is not reactive, and the same object is provided to the parts, passed to `connect()`, and passed to `track<Pascal>()` effects. Reactivity is opt-in where a render reads: a Root or part that must follow every change builds its api with `connect<Pascal>(tracked(service), normalizeProps)` (`tracked` registers the render or computed and returns the same service); an item part of a collection subscribes to its slice with `useSelector(service, (snapshot) => select<Pascal>ItemState(snapshot, props.value))` and calls `connect<Pascal>(service, normalizeProps)`. Never give handlers or effects a reactive read: a core handler that fired inside another component's effect (a dialog focusing a tooltip trigger) would subscribe that effect to this machine, and core state keyed by the service would split in two.
- Presence parts spread `presencePartProps`, call `usePresence({ present: () => getApi().open, forceMount: () => props.forceMount })`, return `null` while `presence.mounted.value` is `false`, and merge `{ ref: presence.ref }` into the host props. Effects use `useTrackWhile(() => getApi().open, service, track<Pascal>)` (`src/use-track-while.ts`): they key off the open state, not `mounted`, so they stop when the exit starts, and they never run during `setup()` or on the server.
- Parts merge with `mergeProps` from `src/merge-props.ts`, not core: it also accepts every form Vue allows for `class` and `style`, so a style string in a prop bag such as `hiddenInputProps` extends a part’s style object instead of replacing it.
- The namespace object is assembled in the component's `index.ts`. Sugar roots that carry static members copy the headless root (`{ ...PopoverRoot, name: "KimakPopover" }`) instead of mutating it. A sugar root that adds a look prop is a wrapper component instead (see the Button and Field sugar). Sugar imports headless parts from the component subpath (`@kimak/headless-vue/field`).
- Sugar for a native text control (`Input`, `Textarea`) supports `v-model` (`modelValue` / `update:modelValue`, not updated during IME composition, as native `v-model`). Controllable machine props use `v-model:<prop>`.
- A prop whose native attribute is spelled differently from the spec prop is accepted in both spellings: `readOnly` / `read-only` and the native `readonly` all mean the same thing on `Input`, `Textarea`, and `FieldControl`.
- A Root that re-renders on its own state and has item parts (every list root: its tab stop follows focus) renders its default slot through `SlotBoundary` (`src/slot-boundary.ts`): `h(tag, rootProps, slots.default ? h(SlotBoundary, { content: slots.default }) : undefined)`. Vue force-updates a child that receives slot content whenever its vnode is recreated, so without the boundary every item re-renders with the root and the per-item `useSelector` subscriptions are worthless.
- The same holds for any part that re-renders while item parts sit in its slot: an overlay positioner re-renders on every measurement (`POSITION`), so a menu's positioner and content render their slot through `SlotBoundary` too. Prove it with a render-count test ("re-renders the content but not its items when the menu is measured").
- A menu-like component whose items re-render per slice gives its structural parts (trigger, positioner, content) a selector that leaves the highlight out (`selectShell` in the Dropdown Menu adapters), so moving the highlight re-renders two items and nothing else.
- A part that may render a component (a link part given `RouterLink`) declares `as` with `asComponentProp("a")` instead of `asProp()`.
- `normalizeProps` turns core's `defaultChecked` into `checked`, so the initial state of a hidden form input is in server-rendered HTML. Core never changes that value after creation, so Vue never patches it and the live state stays with `track<Pascal>()`. A hidden input that carries a `value` (Slider) cannot take it as a prop at all: Vue compares the element with the vnode on every patch and writes even a constant `value` back, over what `track<Pascal>()` wrote. Strip core’s `defaultValue` from the bag and set the initial value with a directive instead: `beforeMount` calls `setAttribute("value", initial)` once, and `getSSRProps` returns `{ value: initial }` so server-rendered HTML carries it (see the Slider root). The directive is `vInitialValue` in `packages/headless/vue/src/initial-value.ts`; import it, do not copy it.
- An effect that lasts as long as the Root is mounted and looks something up once (a form control resolves its form from `form`) is `useTrackWhile(() => true, service, track<Pascal>, () => props.form)`: the fourth argument restarts the effect when its value changes.
- A consumer's template `ref` on a Root that renders two elements (a control and its hidden input) receives the component instance, not the element. Tests read `$el`.
- An item that shares its `{ value, disabled }` with an inner part (a radio item and its indicator) provides a getter through `provide` / `inject` with a private `InjectionKey`, so the inner part follows a change of the item's props. For a component with two root nodes `$el` is the fragment anchor, not the first element; tests find the element in the document.
- Id references that core learns from refs (`aria-controls`, `aria-labelledby`, `aria-describedby`) appear one tick after mount. A test helper that renders and then reads them awaits `flushPromises()` first.
- `useMachine` holds every event sent before the component that created the machine has mounted and runs them, in order, at `onMounted`. Vue calls ref functions while it hydrates, element by element, and does not patch attributes against the server HTML: a report that arrived mid-hydration would change the first client render of a part that comes later in the document (a label before its control, a tab before its panel) and leave that part with the server's attributes. Every component with parts that reference each other has a test named "… after server rendering and hydration" (`renderToString`, then `createSSRApp().mount()`), which also asserts that Vue logged no warning.
- Sugar roots with a look prop are wrapper components; they carry the static members with `Object.assign(wrapper, { Root, Thumb })` on the wrapper, never on a headless export.
- Core handlers arrive as Vue listener keys (`onKeydown`, not `onKeyDown`). A consumer who writes a render function must use the same spelling for the two handlers to merge; templates (`@keydown`) already do.

Svelte specifics: one `.svelte` file per part, runes mode, `ref` callbacks travel as attachments, test fixtures live in `__fixtures__/`.

- Each part's description is an HTML `<!-- @component … -->` comment at the top of its `.svelte` file. Part prop types live in `<name>/types.ts` and extend `PartProps` / `PresencePartProps` from `src/types.ts` (host attributes, `as`, `ref`, and `forceMount` for presence parts).
- Context: `export const [use<Pascal>Context, provide<Pascal>Context] = createContext<<Pascal>ContextValue>("<Pascal>")` (`src/context.ts`, the `[get, set]` order of Svelte's own `createContext`). The key is a private `kimak.<name>` symbol; nothing exports a key. The Root provides `{ getApi: () => api, service }`.
- The Root calls `useMachine(create<Pascal>Machine, () => ({ ...machineProps, id: id ?? uid, dir: dir ?? inheritedDir() }))` with `const propsId = $props.id()` and `const inheritedDir = useDirection()` (a getter, read inside `getProps` so a `DirectionProvider` change reaches the machine). `useMachine` syncs props in a pre-effect and returns the plain service, whose `getSnapshot()` is not reactive; then `const api = $derived.by(() => connect<Pascal>(tracked(service), normalizeProps))`. `tracked(service)` registers the `$derived` with the machine and returns the same service. A Root that renders no element skips `splitProps`.
- A part is `const merged = $derived(mergeProps(getApi().get<Part>Props(), rest))` and `<svelte:element this={as} {...merged}>`. `normalizeProps` and `mergeProps` turn every `ref` (the part's and the consumer's) into its own attachment keyed by the ref function, so a stable `service.ref(name)` is attached once and not re-run when props re-derive. Never `bind:this` a part. Button-tag parts pass the props through `omitNativeButtonAttrs` when `as` is not `"button"`.
- Presence parts: `const presence = usePresence(() => ({ present: getApi().open, forceMount }))`, merge `{ ref: presence.ref }` into the part props, and wrap the element in `{#if presence.mounted}`. Effects (`track<Pascal>`) key off the open state in `$effect` + `tick()`, not `mounted`, so they stop when the exit starts.
- Item parts of collections read `useSelector(service, (snapshot) => select<Pascal>ItemState(snapshot, value))` (it tracks the machine internally) and call `connect<Pascal>(service, normalizeProps)` with the plain service.
- Sugar roots that carry static members are a sugar-local `.svelte` wrapper (`popover.svelte` renders `<PopoverRoot bind:open {...props}>`) with the members assigned in `index.ts`; never `Object.assign` onto a headless export.
- Sugar for a native text control (`Input`, `Textarea`) supports `bind:value` and renders a static element, so it has no `as` (`bind:value` cannot go on `svelte:element`). Native controls take the native attribute spelling (`readonly`); `normalizeProps` maps core's `readOnly` to it.
- `@testing-library/svelte`'s `rerender` assigns the props it is given onto the existing ones: every prop a fixture reads is invalidated, and a key left out keeps its old value (pass `disabled: false` to clear a `disabled: true`). A test of the form "updates only when X changes" needs a harness fixture that hands the component constant props.
- A Root that renders an element and has a `$bindable` prop destructures that prop and its `on<Prop>Change` callback, and splits the rest on `machinePropKeys(spec)` with those two keys filtered out (see the Checkbox root). The change callback always writes the new value back (`checked = next`), never behind an `!== undefined` check, so `bind:checked` also works on a variable that starts `undefined`. As with `bind:open`, a plain `checked={x}` without `bind:` is one-way: a later change of `x` reaches the component, but the component writes its own changes to a local copy and never back to the parent, so the two can drift apart. A parent that must keep its own state uses a function binding.
- A hidden form input is a static `<input {...props} />`, not `svelte:element`: only a static tag writes the initial `checked` into server-rendered HTML.
- A part that is always rendered and has no state of its own (a switch thumb) is just `const merged = $derived(mergeProps(getApi().get<Part>Props(), rest))` spread onto `<svelte:element this={as}>`.
- An item part of a list derives its props like this, so it depends on its slice, its own props, and the consumer's props only: `const getItemState = useSelector(service, (snapshot) => select<Pascal>ItemState(snapshot, value))`, then `$derived.by(() => { getItemState(); const partProps = connect<Pascal>(service, normalizeProps).getItemProps({ value, disabled }); return mergeProps(partProps, rest); })`. The plain service subscribes nothing, so the item follows its slice and its own props only. (Older item parts still wrap the `connect()` call in `untrack`; that is harmless and no longer needed.)
- Sugar-local context (a group's look for its items) uses `setContext` / `getContext` with a private symbol and getters, so a change reaches the items. Svelte's own `createContext` needs a newer Svelte than the peer range allows.
- A bound array (`bind:value`) reaches the machine only as a new array. Mutating it in place (`value.push(…)`) changes nothing; say so in the docs of a list component.
- Tests: wrap a programmatic `element.focus()` in `flushSync()`, or the next Tab reads stale `tabindex` attributes. Count an item's renders with a probe prop: spread `{ get "data-probe"() { renders.push(value); return undefined; } }` onto the item; `mergeProps` reads every consumer prop when that item's props re-derive, so the getter fires only then. It can fire more than once per derivation (a spread onto a component answers a key lookup and a descriptor lookup), so compare which items fired, not how many times. Patches of the element are not a measure, because Svelte skips attributes whose values did not change.
- A `$bindable` prop that a consumer may bind to a variable that starts `undefined` is declared without a fallback (`checked = $bindable()`) and defaulted where it is read (`checked ?? false`): `$bindable(false)` makes `bind:checked={undefined}` throw `props_invalid_value`.
- Ids that a part generates for itself (an item, a group label, a submenu) are `kimak-${$props.id()}`, the same shape the Root uses for its default id.
- Server rendering is tested in a `<name>.ssr.test.ts` file that starts with `// @vitest-environment node` and uses `render` from `svelte/server` (see the Switch and Toggle Group suites).
- An item that renders two elements (a radio button and its hidden input) derives each element's props in its own `$derived.by`, so a change to the consumer's props for one does not re-derive the other.
- One service object per machine: the object `useMachine` returns goes into context, to `connect<Pascal>()` and to `track<Pascal>()`, and nothing but `tracked(service)` and `useSelector` reads it reactively. A core handler, a subscriber, or a document listener of a `track<Pascal>()` effect can fire synchronously inside another component's `$effect` (a dialog that focuses a tooltip trigger); a reactive read there would subscribe that effect to this machine, and core state keyed by the service would split if a part passed a wrapped copy.
- The probe getter cannot count the derivations of a Root that splits its props (`splitProps` copies them once). Count those by wrapping `normalizeProps.element` with `vi.mock` and counting the calls that carry the root's `data-slot` (see the Tabs suite).
- Id references that core learns from refs appear one tick after mount: read them after `await tick()` or inside `waitFor`.
- `Portal` (`src/portal.svelte`) moves its `display: contents` wrapper into the target only while the wrapper has content, and takes it out again when the last part inside unmounts. An empty wrapper left in `document.body` would be made inert by a modal layer that opens around it, together with the overlay that renders into it later (a popover or a dialog inside a dialog). Do not wrap a portal in `{#if open}` to work around timing; the portal already handles it.
- The shared test setup unmounts what a test rendered (`cleanup()`), so a modal dialog left open by one test releases its scroll lock and inert marks before the next. A suite does not call `cleanup()` itself.
- A part that shows a CSS glyph while it is empty renders its children in an `{#if children}` branch. Tests of such a part assert `childElementCount === 0` and an empty `textContent`, not `toBeEmptyDOMElement()`: jsdom counts the anchor Svelte leaves behind.
- The same tests run in every adapter, but a React test whose parent keeps its own state ("stays unchanged when the controlled parent keeps its state", a parent that ignores a form reset) uses a function binding in Svelte (`bind:checked={() => kept, onChange}`); without `bind:` the component keeps its own changes locally and the expectation changes.

## 7. Product sugar (`packages/ui/<framework>/src/<name>/`)

- Sugar makes the common case one import and a few tags. It may bundle parts (`PopoverContent` = portal + positioner + content), set defaults, and add look props that write `data-*` through the spec's attrs helper.
- The API is flat named components in the shadcn shape: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverTitle`. The root of a machine component also carries the parts as static members (`Popover.Trigger`) for client-side use. Look-only sugar has flat exports only: static members would need a client module in React.
- Sugar passes a group's look props to its items through a sugar-local context (a React context, Vue `provide` / `inject`, a Svelte context). An item's own look prop wins (see Toggle Group).
- When sugar bundles an extra element around the one that takes the consumer's attributes (the scroll container of `Table`, the wrapper of `NativeSelect`), attributes and `ref` go to the element the component is named after, and a `rootProps` prop reaches the other one, as `hiddenInputProps` does for a hidden input.
- `<name>-attrs.ts` re-exports the attrs helpers and value lists from `@kimak/spec`. It has no `"use client"` directive. A component without look props (Slider, Radio Group) has no such file.
- No machines, no CSS, no `className` defaults. Look comes from the Tailwind plugin through the anatomy attributes.
- Every sugar component accepts the host element's attributes and forwards them.
- In React, look-only sugar (Badge, Card, Separator, Spinner, Button Group) has no `"use client"` directive, no hooks, and no context, so it renders as a Server Component and ships no JavaScript. It merges with `mergeProps` and supports `render` through `renderElement` from `@kimak/headless-react` (the hook-free form of `useRender`). Sugar for machine components is a client module, and so is look-only sugar that must read a context (`Input` inside a `Field`); keep what such a module imports small, so the standalone case stays light.
- Static ARIA of a look-only part (a breadcrumb separator's `role="presentation"`, `aria-current="page"`, a default `aria-label`) is written in the sugar component, before the consumer's props, and listed in the part's `ariaAttrs`. ARIA that a look-only part computes from its props (a separator's `role` and `aria-orientation`) is computed once, in a pure `<camel>AriaAttrs()` helper next to the attrs helper in `@kimak/spec`, not in each sugar package. The helper owns the prop defaults, so sugar passes the props through untouched. Spread order is anatomy attrs, then ARIA, then consumer props, so a consumer `role` or `data-*` wins.
- Vue sugar declares optional booleans with `optionalBoolean` and the `as` prop with `asProp()` from `@kimak/headless-vue` (a plain `Boolean` prop turns a missing value into `false`). Look-only Svelte sugar spreads its props onto the element and takes no `ref` prop; consumers reach the node with `{@attach}`, which travels through the spread.

## 8. Tailwind recipes (`packages/tailwind/src/recipes/<name>.recipe.ts`)

- Export `<camel>Recipe(): CssInJs`. Select parts through `anatomy.<part>.selector`, states through `[data-state="…"]` and boolean data attributes. Never select on tag names or class names of the component itself.
- Every selector stays inside the component's own `[data-scope="<name>"]`. The plugin emits one sheet per recipe in registry order, so each recipe's rules stay together in the order its author wrote, and it throws when two recipes style the same selector.
- When two components share a look (a field's label and `Label`, `Input` and `Textarea`, a pagination link and `Button`), the recipe that owns it exports a helper that returns the declarations (`labelLook()`, `textControlLook()`, `buttonChrome()` and `buttonVariantLook()`), and the other recipe spreads it under its own selector. Do not select another component's scope, and do not restate another recipe's values.
- Icons drawn in CSS (chevron, dots, check, dash) live in `src/glyphs.ts`. A part shows its glyph while it is empty (`<part>:empty::before`), so an icon passed as content replaces it. In Svelte, render such a part's children in an `{#if children}` branch: an unconditional `{@render children?.()}` leaves an anchor node that some engines do not treat as `:empty`.
- Register the recipe by running `pnpm sync`. It regenerates `src/recipes/index.ts` (the registry, keyed by `<name>`) from the `*.recipe.ts` files and fails if the file does not export `<camel>Recipe`. Do not edit the registry or `src/index.ts`.
- Import the anatomy and look lists from the spec by relative path, without an extension (`../../../spec/src/<name>/<name>.anatomy`), not from `@kimak/spec`: Tailwind loads the plugin source through jiti, which drops named re-exports from the barrel.
- Use the tokens from `theme.ts` (`tokens.primary`, `tokens.card`, `tokens.radiusLg`, `focusRing()`, `mix()`). No hex values outside `theme.css`.
- Variant and size loops read the value lists from the spec's `<name>.look.ts`. The `switch` over a value ends in `default: return assertNever(value, "<what>")` (`src/assert-never.ts`).
- Motion is CSS only, inside `@media (prefers-reduced-motion: no-preference)`. Enter animations key off `[data-state="open"]`, exit animations off `[data-state="closed"]`; a closing part also gets `pointer-events: none` so it ignores the pointer while it animates out. Keyframes used by one recipe live in it (`kimak-<name>-<phase>`). Keyframes shared by several recipes live once in `src/motion.ts` (`spinKeyframes()` → `kimak-spin`), and each recipe that uses them spreads them in, so it still works when an app includes it alone.
- A glyph that must not mirror in RTL (a check mark) is the exception to the logical-properties rule below; say so in a comment.
- Use logical properties (`margin-inline-start`, `border-start-start-radius`) so RTL works without overrides.
- Focus is visible on every interactive part (`:focus-visible` + `focusRing()`). Emit the `:focus-visible` rule after the variant and size rules: they have the same specificity and set `border-color` and `box-shadow`, so a focus rule that comes first loses its ring.
- A part that is interactive only as some elements (a Badge rendered as a link) styles hover and focus through pseudo-classes, `:is(:any-link, :enabled)`, not through tag names.
- Each recipe has a unit test, `src/recipes/<name>.recipe.test.ts`, that calls the recipe and asserts on the returned object with the helpers in `src/testing/recipe-css.ts` (`collectSelectors`, `collectKeyframes`, `findRule`, `unscopedSelectors`): anatomy, state, variant, and size selectors. It never compiles Tailwind. `src/plugin.test.ts` compiles the plugin and iterates the registry, so a new recipe needs no change there.
- Apps pick recipes in the `@plugin` block. Names are the `data-scope` values; an unknown name fails the build and lists the valid ones:

  ```css
  @plugin "@kimak/tailwind" {
    include: button, popover; /* only these; default: every recipe */
    exclude: popover; /* applied after include */
  }
  ```

## 9. Tests

Tests prove behavior through the public surface. No snapshots of markup or look.

| Layer        | Required                                                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| spec         | Spec integrity: parts match the anatomy, every `data-state` part lists its states                                                                           |
| core         | `expectConnectContract`: every machine part emits exactly the spec's `data-*` and every listed `aria-*`; controlled and uncontrolled flows; each event      |
| headless × 3 | One test per `spec.keyboard` row (`it.each`), ARIA wiring, `data-state`, focus management, controlled idiom, `render` / `as`, form integration, `axe` check |
| ui × 3       | The bundled defaults (portal, look attrs), forwarding of host attributes                                                                                    |
| tailwind     | Anatomy and state selectors are present                                                                                                                     |

The same scenarios run in all three adapters, with the same test names, so a gap in one framework is visible. Use `press(user, binding)` and `expectNoAxeViolations(container)` from `@kimak/test-utils`.

When a spec keyboard table lists the same key on two parts (Tab on the root and on an item), key the adapter tests' outcome table by `` `${key}:${slot}` ``. A list component also proves its item subscriptions with a render-count test: each item sits in its own profiler (React `<Profiler>`, a render counter in Vue and Svelte), and focusing or pressing one item commits only the items involved.

A look-only component has no headless layer, so its `ui × 3` tests carry everything: anatomy attributes, each look value, computed ARIA, forwarding of host attributes and class (a consumer `data-*` wins), `render` / `as`, and the axe check.

## 10. Docs (`apps/docs`)

Every component page has the same sections, in this order:

1. The `description` from frontmatter and the main demo (`example="demo"`).
2. **Features**: 3 to 6 bullets of what the component handles for you.
3. **Installation**: `<Installation component="<name>" />`.
4. **Anatomy**: `<AnatomyCode tree={…} />` (the import line and the parts as a nested tree), then `<SpecAnatomy spec={…} />`.
5. **Usage**: `<<Pascal>Demo example="demo" view="code" />`, then one short paragraph per part.
6. **Examples**: one `###` per example: a sentence that says when to use it, then the demo.
7. **Styling**: `<SpecStyling spec={…} />`, plus anything the recipe does that a reader must know (motion, utilities that win).
8. **Accessibility**: how to label the component, then `<SpecKeyboard spec={…} />` (renders nothing when the spec has no keys) and `<SpecAria spec={…} />`.
9. **API reference**: one sentence on composition (`render` in React, `as` in Vue and Svelte), then `<SpecApi spec={…} />`.

The reference blocks (`src/components/spec/Spec*.astro`) read only the spec. If a table is wrong or missing something, fix the spec, not the page. Button, Popover, Button Group, and Spinner are the reference pages.

Writing rules: short sentences, one idea per paragraph, present tense, second person. Say what the reader can do, then how. Use the same terms as the spec. No marketing tone. Examples use the flat named components (`PopoverTrigger`).

### Adding a docs page

Create these files. Nothing else needs an edit: the sidebar, previous / next, search, the components index, and `/llms.txt` come from the frontmatter.

| File                                                                    | What goes in it                                                                                           |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `src/content/docs/components/<name>.mdx`                                | The page. Frontmatter: `title`, `description` (one sentence, also used in the index and search), `group`. |
| `src/demos/<name>/{react,vue,svelte}/<name>-<example>.{tsx,vue,svelte}` | One file per example per framework. Start with `<name>-demo`.                                             |
| `src/demos/<name>/DemoPreview.{tsx,vue,svelte}`                         | The three preview entries. Copy them unchanged from `src/demos/button/`.                                  |
| `src/components/demos/<Pascal>Demo.astro`                               | Copy `ButtonDemo.astro` and replace every `button` with `<name>`.                                         |

- `group` is one of `Actions`, `Forms`, `Overlays`, `Navigation`, `Display` (`src/lib/groups.ts`). Component groups are alphabetical; leave `order` out. An unknown group fails the build.
- An example file is the live preview and the code the reader copies, read at build time. Make it complete and minimal: real imports from `@kimak/ui-react` / `-vue` / `-svelte`, flat names, no layout wrappers (the demo frame lays out top-level elements in a row), no docs-only helpers. React examples export a default component and start with `"use client"` only when they use hooks or event handlers. Use the framework's id API (`useId()`, `$props.id()`) for ids, because all three frameworks render on the same page.
- The `<name>-` prefix keeps file names multi-word, as Vue's lint requires. `example="variants"` in MDX loads `<name>-variants.*`.
- An example that depends on the icon library has one file per library: `<name>-<example>.<library>.<ext>` for `lucide`, `tabler`, `hugeicons`, `phosphor`, and `remix` (see `button-icons.*`). The demo then follows the icon library picker.
- The `example` prop is typed from the files that exist (`astro check` rejects a name that does not; types refresh on `astro dev`, `astro check`, and `astro build`). MDX is not typechecked, so the build also fails on an unknown example, on an example missing in one framework, and on an incomplete set of icon-library files.
- Every preview island is `client:visible`. Only the active framework's preview hydrates; the others hydrate when the reader switches.
- Vue examples that import from `@remixicon/vue` resolve, in the docs build only, to a small stand-in (`src/lib/remix-vue.ts`), because the real package does not tree-shake. A Vue example may only use the glyphs that file exports; adding a glyph there is a change to shared docs infrastructure, so ask for it rather than editing the file while others are working.
- Check a page before you call it done: `pnpm --filter @kimak/docs typecheck` (`astro check`; it does not look inside `.svelte` or `.vue` files), `pnpm check:docs-svelte` (`svelte-check` over the docs app), `pnpm check:docs-vue` (`vue-tsc` over the Vue examples: it checks props in templates too), and `pnpm --filter @kimak/docs build`. Then open the page in a browser in each framework and in both themes.
- To look at a page in a browser while someone else may be running the docs, use the built site: `pnpm --filter @kimak/docs build`, then `pnpm --filter @kimak/docs exec astro preview --port <free port>`. Do not start a second `astro dev` in the same checkout: both servers share `apps/docs/node_modules/.vite`, and the second one rewrites the pre-bundled dependencies under the first, which then serves a broken React runtime until it is restarted.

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
