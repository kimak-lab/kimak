<!--
  @component
  The accordion. Renders the root `<div>` and runs the accordion machine. Its `id` is the
  component id, so a `<label for>` or an anchor can point at it. Supports `bind:value` next to
  `onValueChange`; the value is always an array of the open items' values. Without `multiple`
  opening an item closes the others.

  It does not read the machine state: its props depend only on the props it is given (`id`, `ids`,
  `dir`, `orientation`, `disabled`), so toggling an item does not derive them again.

  ```svelte
  <AccordionRoot bind:value={open}>
    <AccordionItem value="shipping">
      <AccordionHeader>
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
      </AccordionHeader>
      <AccordionContent><AccordionBody>Three to five days.</AccordionBody></AccordionContent>
    </AccordionItem>
  </AccordionRoot>
  ```
-->
<script lang="ts">
  import {
    accordionDefaults,
    connectAccordion,
    createAccordionMachine,
    getAccordionIds,
    machinePropKeys,
    splitProps,
  } from "@kimak/core";
  import { accordionSpec } from "@kimak/spec";
  import { untrack } from "svelte";
  import { useDirection } from "../direction.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideAccordionContext } from "./context.js";
  import type { AccordionRootProps } from "./types.js";

  type BindableKey = "value" | "onValueChange";
  const SPEC_KEYS = machinePropKeys(accordionSpec);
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
  }: AccordionRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createAccordionMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
    dir: split[0].dir ?? inheritedDir(),
    value,
    onValueChange: (next: string[]) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
  }));
  // Only parts that read it (`useAccordion` consumers) depend on the whole snapshot; the derived
  // is lazy, so the root itself never subscribes through it.
  const api = $derived.by(() => connectAccordion(tracked(service), normalizeProps));
  provideAccordionContext({ getApi: () => api, service });

  // The root's props are built from these machine props and nothing else, so it subscribes to
  // that slice instead of to the snapshot.
  const getRootState = useSelector(service, (snapshot) => ({
    id: getAccordionIds(snapshot.props).root,
    dir: snapshot.props.dir ?? "ltr",
    orientation: snapshot.props.orientation ?? accordionDefaults.orientation,
    disabled: Boolean(snapshot.props.disabled ?? accordionDefaults.disabled),
  }));
  const merged = $derived.by(() => {
    getRootState();
    // Core builds the root props from that slice only, so reading the whole snapshot here,
    // without subscribing to it, cannot go stale.
    const rootProps = untrack(() => connectAccordion(service, normalizeProps).getRootProps());
    return mergeProps(rootProps, split[1]);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
