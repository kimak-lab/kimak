<!--
  @component
  The checkbox. Renders the `<button role="checkbox">` and, right after it,
  the visually hidden native `<input type="checkbox">` that submits, resets,
  and validates with the form. Runs the checkbox machine and provides it to
  the parts inside (the indicator). Supports `bind:checked` next to
  `onCheckedChange`; props for the hidden input go through `hiddenInputProps`.

  Inside a `FieldRoot` it is the field's control: the field's label points at
  it, the field's description and error describe it, and it inherits
  `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.

  ```svelte
  <CheckboxRoot name="terms" bind:checked>
    <CheckboxIndicator />
  </CheckboxRoot>
  ```
-->
<script lang="ts">
  import {
    bindFieldControl,
    connectCheckbox,
    createCheckboxMachine,
    machinePropKeys,
    omitNativeButtonAttrs,
    splitProps,
    trackCheckbox,
    type CheckboxCheckedState,
  } from "@kimak/core";
  import { checkboxSpec } from "@kimak/spec";
  import { tick } from "svelte";
  import { useDirection } from "../direction.js";
  import { useFieldControl } from "../field/context.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideCheckboxContext } from "./context.js";
  import type { CheckboxRootProps } from "./types.js";

  type BindableKey = "checked" | "onCheckedChange";
  const SPEC_KEYS = machinePropKeys(checkboxSpec);
  // `checked` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "checked" && key !== "onCheckedChange",
  );

  let {
    children,
    as = "button",
    checked = $bindable(),
    onCheckedChange,
    hiddenInputProps,
    ...props
  }: CheckboxRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getField = useFieldControl();
  const bound = $derived(bindFieldControl(getField(), split[0], { part: "root" }));
  const service = useMachine(createCheckboxMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? uid,
    dir: bound.props.dir ?? inheritedDir(),
    checked,
    onCheckedChange: (next: CheckboxCheckedState) => {
      // Always written back, so `bind:checked` also works on a variable that starts undefined.
      checked = next;
      onCheckedChange?.(next);
    },
  }));
  const api = $derived.by(() => connectCheckbox(tracked(service), normalizeProps));
  provideCheckboxContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), bound.attrs, split[1]));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
  const inputProps = $derived(mergeProps(api.getHiddenInputProps(), hiddenInputProps));

  // `trackCheckbox` looks the owning form up once, so a new `form` id restarts it. The hidden
  // input's attachment is not guaranteed to have run before this effect, so wait a tick before
  // it reads `service.refs`.
  const form = $derived(bound.props.form);
  $effect(() => {
    void form;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackCheckbox(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
<!-- After the root, so a wrapping <label> activates the root, its first labelable descendant.
     Outside the button, because a button cannot contain an input. A static `<input>` (not
     `svelte:element`), so server rendering writes `defaultChecked` as the `checked` attribute. -->
<input {...inputProps} />
