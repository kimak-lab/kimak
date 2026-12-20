<!--
  @component
  The radio group. Renders the `role="radiogroup"` `<div>` and runs the radio
  group machine. While focus is outside the group it is the group's only tab
  stop and forwards focus to the checked item, or to the first enabled item.
  Name it with `aria-label`, `aria-labelledby`, or a `FieldLabel`. Supports
  `bind:value` next to `onValueChange`; the value is `""` while no item is
  checked.

  Inside a `FieldRoot` it is the field's control: the field's label names it
  (`aria-labelledby`, because a `div` is not labelable by `<label for>`), the
  field's description and error describe it, and it inherits `disabled`,
  `invalid`, `required`, and `readOnly` unless it sets them itself.

  ```svelte
  <RadioGroupRoot aria-label="Plan" name="plan" bind:value={plan}>
    <RadioGroupItem value="free" aria-label="Free"><RadioGroupIndicator /></RadioGroupItem>
    <RadioGroupItem value="pro" aria-label="Pro"><RadioGroupIndicator /></RadioGroupItem>
  </RadioGroupRoot>
  ```
-->
<script lang="ts">
  import {
    bindFieldControl,
    connectRadioGroup,
    createRadioGroupMachine,
    machinePropKeys,
    splitProps,
    trackRadioGroup,
  } from "@kimak/core";
  import { radioGroupSpec } from "@kimak/spec";
  import { tick } from "svelte";
  import { useDirection } from "../direction.js";
  import { useFieldControl } from "../field/context.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideRadioGroupContext } from "./context.js";
  import type { RadioGroupRootProps } from "./types.js";

  type BindableKey = "value" | "onValueChange";
  const SPEC_KEYS = machinePropKeys(radioGroupSpec);
  // `value` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "value" && key !== "onValueChange",
  );

  let {
    children,
    as = "div",
    value = $bindable(),
    onValueChange,
    ...props
  }: RadioGroupRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getField = useFieldControl();
  // Bound before `id` falls back to the generated one, so the field can tell an explicit `id`
  // from a generated one. The root is a `<div>`: the label cannot use `for`, so the field's
  // label and description reach it through `aria-labelledby` and `aria-describedby`.
  const bound = $derived(
    bindFieldControl(getField(), split[0], { part: "root", labelable: false }),
  );
  const service = useMachine(createRadioGroupMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? uid,
    dir: bound.props.dir ?? inheritedDir(),
    value,
    onValueChange: (next: string) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
  }));
  // The root re-derives on every change (its tab stop follows the focused item); the items do
  // not read this, they subscribe to their own slice.
  const api = $derived.by(() => connectRadioGroup(tracked(service), normalizeProps));
  provideRadioGroupContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), bound.attrs, split[1]));

  // One effect for the whole group: `trackRadioGroup` reads the hidden inputs from the service's
  // refs on each change. It looks the owning form up once, so a new `form` id restarts it. The
  // items' attachments are not guaranteed to have run before this effect, so wait a tick before
  // it reads `service.refs`.
  const form = $derived(bound.props.form);
  $effect(() => {
    void form;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackRadioGroup(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
