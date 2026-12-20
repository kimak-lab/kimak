<!--
  @component
  The field. Renders a `<div>`, runs the field machine, and wires the label,
  control, description, and error inside it to each other. Every part carries
  the field state (`data-invalid`, `data-disabled`, `data-required`,
  `data-readonly`). Kimak controls (Input, Textarea, Checkbox, …) rendered
  inside it join it on their own.

  ```svelte
  <FieldRoot invalid={!valid} required>
    <FieldLabel>Email</FieldLabel>
    <FieldControl type="email" />
    <FieldDescription>We never share it.</FieldDescription>
    <FieldError>Enter a valid email.</FieldError>
  </FieldRoot>
  ```
-->
<script lang="ts">
  import { connectField, createFieldMachine, machinePropKeys, splitProps } from "@kimak/core";
  import { fieldSpec } from "@kimak/spec";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideFieldContext } from "./context.js";
  import type { FieldRootProps } from "./types.js";

  const MACHINE_KEYS = machinePropKeys(fieldSpec);

  let { children, as = "div", ...props }: FieldRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createFieldMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
  }));
  const api = $derived.by(() => connectField(tracked(service), normalizeProps));
  provideFieldContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), split[1]));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
