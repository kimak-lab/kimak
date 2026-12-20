<!--
  @component
  The combobox. Runs the combobox machine and provides it to the parts. It renders no element of
  its own and does not follow the open state, the highlight, the text, or the value. Supports
  `bind:value` (always an array), `bind:inputValue`, and `bind:open` next to `onValueChange`,
  `onInputValueChange`, and `onOpenChange`.

  Inside a `FieldRoot` the combobox is the field's control: the field's label points at the input
  and names it and the list, the field's description and error describe it, and it inherits
  `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.

  The component does not filter: render the items that match the text, or give `items` here and
  an `item` snippet to `ComboboxList`, and it does.

  ```svelte
  <ComboboxRoot items={fruits} name="fruit" bind:value>
    <ComboboxControl>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxTrigger aria-label="Toggle options" />
    </ComboboxControl>
    <ComboboxPortal>
      <ComboboxPositioner>
        <ComboboxContent>
          <ComboboxList aria-label="Fruits">
            {#snippet item(fruit)}
              <ComboboxItem value={fruit.value}>
                <ComboboxItemText>{fruit.label}</ComboboxItemText>
              </ComboboxItem>
            {/snippet}
          </ComboboxList>
        </ComboboxContent>
      </ComboboxPositioner>
    </ComboboxPortal>
  </ComboboxRoot>
  ```
-->
<script lang="ts">
  import {
    bindComboboxFieldControl,
    connectCombobox,
    createComboboxMachine,
    type FieldControlLinkAttrs,
  } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { useFieldControl } from "../field/context.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideComboboxContext } from "./context.js";
  import type { ComboboxRootProps } from "./types.js";

  const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

  // The root renders no element, so every prop but `children` is a machine prop and there is
  // nothing to split. `value`, `inputValue`, and `open` are `$bindable`, declared without a
  // fallback so a bound variable may start `undefined`, and destructured with their callbacks.
  let {
    children,
    value = $bindable(),
    onValueChange,
    inputValue = $bindable(),
    onInputValueChange,
    open = $bindable(),
    onOpenChange,
    ...props
  }: ComboboxRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getField = useFieldControl();
  // Bound before `id` falls back to the generated one, so the field can tell an explicit `id`
  // from a generated one. Derived from the field getter, so a change of the field (its label
  // appearing, a flag changing) reaches the machine.
  const bound = $derived(bindComboboxFieldControl(getField(), { ...props }));
  const service = useMachine(createComboboxMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? uid,
    dir: bound.props.dir ?? inheritedDir(),
    // A new array, so the machine never holds the consumer's own (a `$state` proxy included).
    value: value === undefined ? undefined : [...value],
    inputValue,
    open,
    onValueChange: (next: string[]) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
    onInputValueChange: (next: string) => {
      inputValue = next;
      onInputValueChange?.(next);
    },
    onOpenChange: (next: boolean) => {
      open = next;
      onOpenChange?.(next);
    },
  }));
  // Only `useCombobox` consumers read this: the parts connect the plain service themselves, each
  // from the slice it renders, so the root never follows the highlight on their behalf. A
  // `$derived` nobody reads is never computed.
  const api = $derived.by(() => connectCombobox(tracked(service), normalizeProps));

  // Primitives, so the object below changes only when the field's references do.
  const fieldRef = $derived(bound.attrs.ref);
  const describedBy = $derived(bound.attrs["aria-describedby"]);
  const fieldAttrs = $derived<FieldControlLinkAttrs>(
    fieldRef || describedBy ? { ref: fieldRef, "aria-describedby": describedBy } : NO_FIELD_ATTRS,
  );
  provideComboboxContext({ getApi: () => api, service, getFieldAttrs: () => fieldAttrs });
</script>

{@render children?.()}
