# @kimak/headless-react

## 0.1.0

### Minor Changes

- [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Checkbox, the first form control with its own machine, in React, Vue, and Svelte.
  
  - `@kimak/spec`: `checkboxSpec` and `checkboxAnatomy` (root, indicator, hiddenInput), `CheckboxCheckedState` (`boolean | "indeterminate"`, also exported from the headless and ui packages), and `checkboxDataStates` (`checked`, `unchecked`, `indeterminate`).
  - `@kimak/core`: `createCheckboxMachine`, `connectCheckbox`, and `trackCheckbox`. The root is a `<button role="checkbox">` with `aria-checked` `true` / `false` / `mixed`; Space toggles, Enter does not, and an indeterminate checkbox becomes checked. The hidden input mirrors the state, so the form submits `value` (default `"on"`) while checked, validates `required`, and restores the initial state on reset. User toggles reach native `change` listeners and React `onChange` on the hidden input; prop and reset changes do not. `readOnly` keeps the checkbox focusable and submitted but ignores the user. Inside a Field it joins through `bindFieldControl`: the root's id is the `id` prop itself (`<Checkbox id="terms" />` renders `id="terms"`), and the field's label points at it; without an `id` the root takes the field's control id.
  - `@kimak/headless-react`: `CheckboxRoot` (renders the hidden input after itself; `hiddenInputProps` reaches it), `CheckboxIndicator` (presence part with `forceMount`), and `useCheckbox()`.
  - `@kimak/headless-vue`: `CheckboxRoot` (renders the hidden input after itself; `hiddenInputProps` reaches it; `as` sets the host tag; supports `v-model:checked`), `CheckboxIndicator` (presence part with `forceMount`), and `useCheckbox()`.
  - `@kimak/headless-svelte`: `CheckboxRoot` (renders the hidden input after itself; `hiddenInputProps` reaches it; `as` sets the host tag; supports `bind:checked`, also on a variable that starts `undefined`), `CheckboxIndicator` (presence part with `forceMount`), and `useCheckbox()`.
  - `@kimak/tailwind`: `checkbox` recipe in the shadcn/ui look, with a CSS check and dash drawn in an empty indicator.
  - `@kimak/ui-react`: `Checkbox`, the one-tag form; its children replace the drawn mark.
  - `@kimak/ui-vue`: `Checkbox`, the one-tag form with `v-model:checked`; its default slot replaces the drawn mark.
  - `@kimak/ui-svelte`: `Checkbox`, the one-tag form with `bind:checked`; its children replace the drawn mark.

- [`436cde6`](https://github.com/kimak-lab/kimak/commit/436cde65f87bbef7bac500fa403de9e320267604) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Dialog, a modal window over the page, in React, Vue, and Svelte.
  
  - `@kimak/spec`: `dialogSpec` and `dialogAnatomy` (trigger, overlay, content, header, title, description, footer, close; there is no root element), `dialogContentAttrs()`.
  - `@kimak/core`: `createDialogMachine`, `connectDialog`, `getDialogIds`, and `trackDialog`, which composes the platform utilities: a dismissable layer, a focus scope that traps Tab while modal, `lockScroll`, and `markOthersInert`. Nested dialogs work through the shared stacks and counts. `DialogVariant` (`dialogVariant`, `getDialogBehavior`) lets a component built on the dialog machine, such as Alert Dialog or Sheet, change the anatomy, the content role, the behavior defaults, and the initial focus.
  - `@kimak/headless-react`: compound `Dialog` parts (`DialogRoot`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`), `useDialog`, and `useDialogService`.
  - `@kimak/tailwind`: dialog recipe with a dimmed overlay, a centered panel, header and footer layout, a corner close button drawn in CSS while it is empty, and enter and exit motion.
  - `@kimak/ui-react`: `Dialog` sugar where `DialogContent` bundles the portal, the overlay, the content, and a close button (`showCloseButton`, `closeLabel`).
  - `@kimak/headless-vue`: compound `Dialog` parts (`DialogRoot` with `v-model:open` next to `onOpenChange`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`), `useDialog()` (returns a getter), and `useDialogService()`.
  - `@kimak/ui-vue`: `Dialog` sugar where `DialogContent` bundles the portal, the overlay, the content, and a close button (`showCloseButton`, `closeLabel`). Supports `v-model:open`.
  - `@kimak/headless-svelte`: compound `Dialog` parts (`DialogRoot` with `bind:open` next to `onOpenChange`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`), `useDialog()` (returns a getter), and `useDialogService()`.
  - `@kimak/ui-svelte`: `Dialog` sugar where `DialogContent` bundles the portal, the overlay, the content, and a close button (`showCloseButton`, `closeLabel`). Supports `bind:open`.

- [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Field, the foundation of the form family, with Label, Input, and Textarea, in React, Vue, and Svelte.
  
  - `@kimak/spec`: `fieldSpec` and `fieldAnatomy` (root, label, control, description, error, content), `fieldAttrs()` with the `orientation` look. Look-only `labelSpec`, `inputSpec` (`size`: `sm` | `md` | `lg`), and `textareaSpec`, with `labelAttrs()`, `inputAttrs()`, and `textareaAttrs()`.
  - `@kimak/core`: `createFieldMachine` and `connectField`. The label points at the control, the control is described by the rendered description and, while invalid, the `role="alert"` error, and every part carries `data-invalid`, `data-disabled`, `data-required`, and `data-readonly`. Controls join a field through `createFieldControlSelector` (the binding value), `bindFieldControl` (controls with a machine), and `getFieldControlAttrs` (native elements). The label points at the id the control was given (`<Input id="email" />`, `<Checkbox id="terms" />`), else at the field's control id; an explicit `for` on the label wins. `getContentProps()` serves the content part.
  - `@kimak/headless-react`: compound `Field` parts (including `FieldContent`, the column that groups the label, the description, and the error beside a control in a horizontal field), `useField()`, and `useFieldControl()`, which returns the binding inside a field and `null` outside.
  - `@kimak/tailwind`: `field`, `label`, `input`, and `textarea` recipes. The field's content column takes the free space and aligns a horizontal field's control with the first line of text. Field labels share the Label look; Input sizes match the Button heights; Textarea grows with `field-sizing: content`.
  - `@kimak/ui-react`: `Field` (with `orientation`), `FieldLabel`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `Label` (Server Component), and `Input` and `Textarea`, which wire themselves inside a `Field`.
  - `@kimak/headless-vue`: compound `Field` parts (`as` composition, including `FieldContent`), `useField()`, and `useFieldControl()`, which returns a getter for the binding inside a field and a getter for `null` outside. `FieldRoot` accepts the native `readonly` next to `readOnly`.
  - `@kimak/ui-vue`: `Field` (with `orientation`), `FieldLabel`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `Label`, and `Input` and `Textarea`, which wire themselves inside a `Field` and support `v-model` (with `.trim` and `.number`).
  - `@kimak/headless-svelte`: compound `Field` parts (`as` composition, including `FieldContent`), `useField()`, and `useFieldControl()`, which returns a getter for the binding inside a field and a getter for `null` outside.
  - `@kimak/ui-svelte`: `Field` (with `orientation`), `FieldLabel`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `Label`, and `Input` and `Textarea`, which wire themselves inside a `Field` and support `bind:value`.

- [`8054914`](https://github.com/kimak-lab/kimak/commit/8054914776f754d745b2a0f8d3abf5ac4250722f) Thanks [@triadmoko](https://github.com/triadmoko)! - First public release of the Kimak Button catalog: spec, core, React/Vue/Svelte adapters, product sugar, and Tailwind plugin.

- [`0b47d66`](https://github.com/kimak-lab/kimak/commit/0b47d66460022e7b39d70ad9db35bba1a7de709f) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Popover, the first overlay component (React only for now).
  
  - `@kimak/spec`: `popoverSpec` and `popoverAnatomy` (trigger, positioner, content, title, description, close).
  - `@kimak/core`: `createPopoverMachine`, `connectPopover`, `trackPopover` (dismiss, focus, positioning), plus `computePosition` / `autoUpdate` in platform with flip and shift, no floating-ui dependency.
  - `@kimak/headless-react`: compound `Popover` parts and `usePopover`.
  - `@kimak/tailwind`: popover recipe targeting the anatomy selectors.
  - `@kimak/ui-react`: `Popover` sugar where `Popover.Content` bundles portal, positioner and content; `popoverContentAttrs()`.

- [`436cde6`](https://github.com/kimak-lab/kimak/commit/436cde65f87bbef7bac500fa403de9e320267604) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Radio Group, in React, Vue, and Svelte: a set of options of which at most one is checked, with a roving tab stop and a hidden native radio per item.
  
  - `@kimak/spec`: `radioGroupSpec`, `radioGroupAnatomy` (`root`, `item`, `indicator`, `hiddenInput`).
  - `@kimak/core`: `createRadioGroupMachine`, `connectRadioGroup`, `trackRadioGroup`, `selectRadioGroupItemState`. The arrow keys move focus and check the item they land on in both orientations, Space checks the focused item, and Enter submits the form instead of checking.
  - `@kimak/headless-react`, `@kimak/headless-vue`, `@kimak/headless-svelte`: `RadioGroupRoot`, `RadioGroupItem` (renders the hidden input after the button; `hiddenInputProps`), `RadioGroupIndicator`, `useRadioGroup()`, and the `RadioGroup` namespace. The root joins a `Field`, labelled with `aria-labelledby`. Items subscribe to their own slice, so checking or focusing an item re-renders only the items involved.
  - `@kimak/tailwind`: `radio-group` recipe: a grid with a small gap, a round bordered item with a dot while checked, focus, invalid, and disabled looks.
  - `@kimak/ui-*`: `RadioGroup` and `RadioGroupItem`, which bundles its indicator, so `<RadioGroupItem value="a" id="r1" />` next to a `<Label htmlFor="r1">` works as in shadcn/ui.

- [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Slider: a control that picks one number, or a range with several thumbs, by dragging or with the keyboard, in React, Vue, and Svelte.
  
  - `@kimak/spec`: `sliderSpec` and `sliderAnatomy` (root, track, range, thumb, hiddenInput). The value is always a `number[]` with one entry per thumb, controlled through `value` / `defaultValue` / `onValueChange`, plus `onValueCommit` when the user finishes a change.
  - `@kimak/core`: `createSliderMachine`, `connectSlider`, and `trackSlider`. Every thumb is a `role="slider"` `<span>` and a tab stop. Arrow keys, Page Up, Page Down, Home, and End move the focused thumb (Arrow Left and Arrow Right mirror in right-to-left text), and pressing the track moves the closest thumb and drags it through `trackPointerDrag`, batched per animation frame. Thumbs never cross, and `minStepsBetweenThumbs` keeps them apart. Positions are inline styles in percent, so the slider renders on the server. One visually hidden `<input type="range">` per thumb submits and resets with a form (`name`, or `name[]` with several thumbs), reports user changes as native `input` and `change` events, and is left out of the form while disabled. It joins a Field through `bindFieldControl`, and each thumb takes the field's label and description.
  - `@kimak/headless-react`: `SliderRoot` (renders the hidden inputs after its children; `hiddenInputProps` reaches them), `SliderTrack`, `SliderRange`, `SliderThumb`, and `useSlider()`. Each thumb subscribes to its own slice, so dragging one thumb does not re-render the others.
  - `@kimak/headless-vue`: `SliderRoot` (renders the hidden inputs after its content; `hiddenInputProps` reaches them, `v-model:value` next to `onValueChange`), `SliderTrack`, `SliderRange`, `SliderThumb`, and `useSlider()`. Each thumb subscribes to its own slice, so dragging one thumb does not re-render the others.
  - `@kimak/tailwind`: `slider` recipe in the shadcn/ui look, in both orientations, with focus, invalid, read-only, and disabled states.
  - `@kimak/ui-react`: `Slider`, the one-tag form: `<Slider defaultValue={[50]} />` renders the track, the range, one thumb per value, and the hidden inputs.
  - `@kimak/ui-vue`: `Slider`, the one-tag form: `<Slider :default-value="[50]" />` renders the track, the range, one thumb per value, and the hidden inputs. Supports `v-model:value`.
  - `@kimak/headless-svelte`: `SliderRoot` (renders the hidden inputs after its children; `hiddenInputProps` reaches them, `bind:value` next to `onValueChange`), `SliderTrack`, `SliderRange`, `SliderThumb`, and `useSlider()`. Each thumb subscribes to its own slice, so dragging one thumb does not update the others.
  - `@kimak/ui-svelte`: `Slider`, the one-tag form: `<Slider defaultValue={[50]} />` renders the track, the range, one thumb per value, and the hidden inputs. Supports `bind:value`.

- [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Switch: a `<button role="switch">` with a sliding thumb that is on or off, toggles on click, Space, and Enter, submits, resets, and validates with a form through a visually hidden native checkbox, and joins a Field. Ships the spec (`switchSpec`, `switchAnatomy`, `switchAttrs`, `switchSizes`), the core machine (`createSwitchMachine`, `connectSwitch`, `trackSwitch`), the React headless parts (`SwitchRoot`, `SwitchThumb`, `useSwitch`), the React sugar (`Switch` with a `size` look prop, `sm` or `md`), and the Tailwind recipe.

- [`436cde6`](https://github.com/kimak-lab/kimak/commit/436cde65f87bbef7bac500fa403de9e320267604) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Tabs (React only for now).
  
  - `@kimak/spec`: `tabsSpec` and `tabsAnatomy` (root, list, trigger, content), `tabsActivationModes`, and the `tabsDataStates` (`active`, `inactive`).
  - `@kimak/core`: `createTabsMachine`, `connectTabs`, the slice selectors `selectTabsTriggerState` and `selectTabsContentState`, and `getTabsIds`, `getTabsTriggerId`, `getTabsContentId`. One tab stop with a roving tabindex, `activationMode` `automatic` or `manual`, and ARIA references that exist only while the other part is rendered.
  - `@kimak/headless-react`: compound `Tabs` parts (`TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`) and `useTabs`. Triggers and panels subscribe to their own slice; `TabsContent` is a presence part with `forceMount`.
  - `@kimak/tailwind`: tabs recipe targeting the anatomy selectors.
  - `@kimak/ui-react`: `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent`, with the parts as static members of `Tabs`.

- [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06) Thanks [@triadmoko](https://github.com/triadmoko)! - Add Toggle and Toggle Group in React. Toggle Group is the first list component: it sets the roving-focus and per-item-subscription pattern for Radio Group, Tabs, Accordion, menus, and selects. Vue and Svelte follow.
  
  - `@kimak/core` platform: the list-navigation helpers gain what list components need. `getListMove` takes the keyboard event and ignores keys pressed with Alt, Control, or Meta (and Shift unless `allowShift`). `queryListItems` and `findListItem` take `rootSelector` to leave out the items of a nested list. New `getNextListItem` (the element a move lands on) and `getListEntryItem` (the item Tab lands on).
  
  - `@kimak/spec`: `toggleSpec`, `toggleAnatomy` (root), `toggleDataStates` (`on`, `off`), and the look vocabulary `toggleVariants` (`default`, `outline`), `toggleSizes` (`sm`, `md`, `lg`), `toggleAttrs()`. `toggleGroupSpec`, `toggleGroupAnatomy` (root, item), `toggleGroupAttrs()`, `toggleGroupItemAttrs()`, and the type `ToggleGroupItemProps`.
  - `@kimak/core`: `createToggleMachine` and `connectToggle`: a native `<button>` with `aria-pressed` and a controllable `pressed`. `createToggleGroupMachine`, `connectToggleGroup`, `selectToggleGroupItemState`, and `getToggleGroupNextValue`. `multiple` (default `false`) lets any number of items be on; the value is a `string[]` either way, and without `multiple` pressing the pressed item turns it off. Items are toggle buttons with `aria-pressed` in both modes. The group is one tab stop with a roving tabindex: Tab lands on the first pressed item, else the first enabled one; the arrow keys (mirrored in RTL, following `orientation`), Home, and End move focus between the enabled items, read from the DOM in order; `loop` wraps.
  - `@kimak/headless-react`: `ToggleRoot` and `useToggle()`; `ToggleGroupRoot`, `ToggleGroupItem`, and `useToggleGroup()`. Each item subscribes to its own slice, so pressing an item or moving focus re-renders only the items involved.
  - `@kimak/tailwind`: `toggle` recipe in the shadcn/ui look, with `toggleLook()` and `toggleStates()` for other recipes; `toggle-group` recipe that gives the items the Toggle look and joins them along the orientation.
  - `@kimak/ui-react`: `Toggle` (`variant`, `size`) and `ToggleGroup` / `ToggleGroupItem`; the group passes `variant` and `size` down to its items, and an item's own props win.

### Patch Changes

- Updated dependencies [[`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`3bd590b`](https://github.com/kimak-lab/kimak/commit/3bd590b8a2b61f5a424acd374339d0ef21065603), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`436cde6`](https://github.com/kimak-lab/kimak/commit/436cde65f87bbef7bac500fa403de9e320267604), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`8054914`](https://github.com/kimak-lab/kimak/commit/8054914776f754d745b2a0f8d3abf5ac4250722f), [`0b47d66`](https://github.com/kimak-lab/kimak/commit/0b47d66460022e7b39d70ad9db35bba1a7de709f), [`436cde6`](https://github.com/kimak-lab/kimak/commit/436cde65f87bbef7bac500fa403de9e320267604), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06), [`436cde6`](https://github.com/kimak-lab/kimak/commit/436cde65f87bbef7bac500fa403de9e320267604), [`2a94165`](https://github.com/kimak-lab/kimak/commit/2a941658fc5b742af2a4c9ac1e6f9e11303d1c06)]:
  - @kimak/spec@0.1.0
  - @kimak/core@0.1.0
