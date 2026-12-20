<!--
  @component
  The tooltip. Owns the open state and provides it to the other parts, with the group of the
  closest `TooltipProvider`. It renders no element of its own. Supports `bind:open` next to
  `onOpenChange`.

  ```svelte
  <TooltipRoot>
    <TooltipTrigger>Save</TooltipTrigger>
    <TooltipPortal>
      <TooltipPositioner>
        <TooltipContent>Save the document</TooltipContent>
      </TooltipPositioner>
    </TooltipPortal>
  </TooltipRoot>
  ```
-->
<script lang="ts">
  import { connectTooltip, createTooltipMachine } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideTooltipContext, useTooltipGroupContext } from "./context.js";
  import type { TooltipRootProps } from "./types.js";

  // The root renders no element, so every prop but `children` is a machine prop and there is
  // nothing to split.
  let {
    children,
    id,
    dir,
    open = $bindable(),
    onOpenChange,
    ...props
  }: TooltipRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getGroup = useTooltipGroupContext();
  const service = useMachine(createTooltipMachine, () => ({
    ...props,
    id: id ?? uid,
    dir: dir ?? inheritedDir(),
    // Not in the spec: the group is not a consumer prop, so it is passed on explicitly.
    group: getGroup(),
    open,
    onOpenChange: (next: boolean) => {
      // Always written back, so `bind:open` also works on a variable that starts undefined.
      open = next;
      onOpenChange?.(next);
    },
  }));
  const api = $derived.by(() => connectTooltip(tracked(service), normalizeProps));
  provideTooltipContext({ getApi: () => api, service });
</script>

{@render children?.()}
