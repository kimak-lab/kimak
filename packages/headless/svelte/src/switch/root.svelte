<!--
  @component
  The switch. Renders the `<button role="switch">` and, right after it, the
  visually hidden native `<input type="checkbox">` that submits, resets, and
  validates with the form. Runs the switch machine and provides it to the
  parts inside (the thumb). Supports `bind:checked` next to
  `onCheckedChange`; props for the hidden input go through
  `hiddenInputProps`.

  Inside a `FieldRoot` it is the field's control: the field's label points at
  it, the field's description and error describe it, and it inherits
  `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.

  ```svelte
  <SwitchRoot name="wifi" bind:checked>
    <SwitchThumb />
  </SwitchRoot>
  ```
-->
<script lang="ts">
  import {
    bindFieldControl,
    connectSwitch,
    createSwitchMachine,
    machinePropKeys,
    omitNativeButtonAttrs,
    splitProps,
    trackSwitch,
  } from "@kimak/core";
  import { switchSpec } from "@kimak/spec";
  import { tick } from "svelte";
  import { useDirection } from "../direction.js";
  import { useFieldControl } from "../field/context.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideSwitchContext } from "./context.js";
  import type { SwitchRootProps } from "./types.js";

  type BindableKey = "checked" | "onCheckedChange";
  const SPEC_KEYS = machinePropKeys(switchSpec);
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
  }: SwitchRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getField = useFieldControl();
  // Bound before `id` falls back to the generated one, so the field can tell an explicit `id`
  // from a generated one.
  const bound = $derived(bindFieldControl(getField(), split[0], { part: "root" }));
  const service = useMachine(createSwitchMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? uid,
    dir: bound.props.dir ?? inheritedDir(),
    checked,
    onCheckedChange: (next: boolean) => {
      // Always written back, so `bind:checked` also works on a variable that starts undefined.
      checked = next;
      onCheckedChange?.(next);
    },
  }));
  const api = $derived.by(() => connectSwitch(tracked(service), normalizeProps));
  provideSwitchContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), bound.attrs, split[1]));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
  const inputProps = $derived(mergeProps(api.getHiddenInputProps(), hiddenInputProps));

  // `trackSwitch` looks the owning form up once, so a new `form` id restarts it. The hidden
  // input's attachment is not guaranteed to have run before this effect, so wait a tick before
  // it reads `service.refs`.
  const form = $derived(bound.props.form);
  $effect(() => {
    void form;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackSwitch(service);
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
