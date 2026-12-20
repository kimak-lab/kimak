<!--
  @component
  The popover. Owns the open state and provides it to the other parts. It
  renders no element of its own. Supports `bind:open` next to `onOpenChange`.

  ```svelte
  <PopoverRoot>
    <PopoverTrigger>Settings</PopoverTrigger>
    <PopoverPositioner>
      <PopoverContent>…</PopoverContent>
    </PopoverPositioner>
  </PopoverRoot>
  ```
-->
<script lang="ts">
  import { connectPopover, createPopoverMachine } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { providePopoverContext } from "./context.js";
  import type { PopoverRootProps } from "./types.js";

  // The root renders no element, so every prop but `children` is a machine
  // prop and there is nothing to split.
  let {
    children,
    id,
    dir,
    open = $bindable(),
    onOpenChange,
    ...props
  }: PopoverRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createPopoverMachine, () => ({
    ...props,
    id: id ?? uid,
    dir: dir ?? inheritedDir(),
    open,
    onOpenChange: (next: boolean) => {
      // Always written back, so `bind:open` also works on a variable that starts undefined.
      open = next;
      onOpenChange?.(next);
    },
  }));
  const api = $derived.by(() => connectPopover(tracked(service), normalizeProps));
  providePopoverContext({ getApi: () => api, service });
</script>

{@render children?.()}
