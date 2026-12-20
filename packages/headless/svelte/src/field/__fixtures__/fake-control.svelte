<!--
  @component
  A test-only control with its own machine and a `<button>` root, built the
  way Checkbox, Switch, and the other form controls join a field:
  `useFieldControl()` + `bindFieldControl()`.
-->
<script lang="ts">
  import { bindFieldControl, splitProps } from "@kimak/core";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { mergeProps } from "../../merge-props.js";
  import { tracked, useMachine } from "../../use-machine.svelte.js";
  import { useFieldControl } from "../context.js";
  import {
    createFakeMachine,
    FAKE_MACHINE_KEYS,
    getFakeRootProps,
    type FakeMachineProps,
  } from "./fake-machine.js";

  let {
    labelable = true,
    onCompute,
    ...props
  }: FakeMachineProps &
    Omit<HTMLButtonAttributes, keyof FakeMachineProps> & {
      /** Renders a `div` with `role="radiogroup"`, which `<label for>` cannot label. */
      labelable?: boolean;
      /** Called each time the control recomputes its binding to the field. */
      onCompute?: () => void;
    } = $props();
  const split = $derived(splitProps(props, FAKE_MACHINE_KEYS));

  const propsId = $props.id();
  // The lines every control adds to join a field:
  const getField = useFieldControl();
  const bound = $derived.by(() => {
    onCompute?.();
    return bindFieldControl(getField(), split[0], { part: "root", labelable });
  });
  const service = useMachine(createFakeMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? `kimak-${propsId}`,
  }));
  const merged = $derived(mergeProps(getFakeRootProps(tracked(service)), bound.attrs, split[1]));
</script>

{#if labelable}
  <button
    type="button"
    role="checkbox"
    aria-checked="false"
    disabled={tracked(service).getSnapshot().props.disabled}
    {...merged}
  ></button>
{:else}
  <div role="radiogroup" {...merged}></div>
{/if}
