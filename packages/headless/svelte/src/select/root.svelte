<!--
  @component
  The select. Runs the select machine and provides it to the parts. It renders no element of its
  own and does not follow the highlight, the open state, or the value. Supports `bind:value` and
  `bind:open` next to `onValueChange` and `onOpenChange`.

  Inside a `FieldRoot` the select is the field's control: the field's label points at the trigger
  and names it and the list, the field's description and error describe it, and it inherits
  `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.

  ```svelte
  <SelectRoot name="fruit" bind:value>
    <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Pick a fruit" /></SelectTrigger>
    <SelectPortal>
      <SelectPositioner>
        <SelectContent>
          <SelectItem value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
        </SelectContent>
      </SelectPositioner>
    </SelectPortal>
  </SelectRoot>
  ```
-->
<script lang="ts">
  import {
    bindSelectFieldControl,
    connectSelect,
    createSelectMachine,
    type FieldControlLinkAttrs,
  } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { useFieldControl } from "../field/context.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideSelectContext } from "./context.js";
  import type { SelectRootProps } from "./types.js";

  const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

  // The root renders no element, so every prop but `children` is a machine prop and there is
  // nothing to split. `value` and `open` are `$bindable` and destructured with their callbacks.
  let {
    children,
    value = $bindable(),
    onValueChange,
    open = $bindable(),
    onOpenChange,
    ...props
  }: SelectRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getField = useFieldControl();
  // Bound before `id` falls back to the generated one, so the field can tell an explicit `id`
  // from a generated one. Derived from the field getter, so a change of the field (its label
  // appearing, a flag changing) reaches the machine.
  const bound = $derived(bindSelectFieldControl(getField(), { ...props }));
  const service = useMachine(createSelectMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? uid,
    dir: bound.props.dir ?? inheritedDir(),
    value,
    open,
    onValueChange: (next: string) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
    onOpenChange: (next: boolean) => {
      open = next;
      onOpenChange?.(next);
    },
  }));
  // Only `useSelect` consumers read this: the parts connect the plain service themselves, each
  // from the slice it renders, so the root never follows the highlight on their behalf. A
  // `$derived` nobody reads is never computed.
  const api = $derived.by(() => connectSelect(tracked(service), normalizeProps));

  // Primitives, so the object below changes only when the field's references do.
  const fieldRef = $derived(bound.attrs.ref);
  const describedBy = $derived(bound.attrs["aria-describedby"]);
  const labelledBy = $derived(bound.attrs["aria-labelledby"]);
  const fieldAttrs = $derived<FieldControlLinkAttrs>(
    fieldRef || describedBy || labelledBy
      ? { ref: fieldRef, "aria-describedby": describedBy, "aria-labelledby": labelledBy }
      : NO_FIELD_ATTRS,
  );
  provideSelectContext({ getApi: () => api, service, getFieldAttrs: () => fieldAttrs });
</script>

{@render children?.()}
