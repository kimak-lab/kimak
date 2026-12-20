<!--
  @component
  The hover card. Owns the open state and provides it to the other parts. It renders no element
  of its own. Supports `bind:open` next to `onOpenChange`.

  A hover card is supplementary: it previews what is behind a link for sighted users and is not
  announced. Everything in it must also be reachable by following the link.

  ```svelte
  <HoverCardRoot>
    <HoverCardTrigger href="/ada">Ada Lovelace</HoverCardTrigger>
    <HoverCardPortal>
      <HoverCardPositioner>
        <HoverCardContent>Mathematician, wrote the first program.</HoverCardContent>
      </HoverCardPositioner>
    </HoverCardPortal>
  </HoverCardRoot>
  ```
-->
<script lang="ts">
  import { connectHoverCard, createHoverCardMachine } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideHoverCardContext } from "./context.js";
  import type { HoverCardRootProps } from "./types.js";

  // The root renders no element, so every prop but `children` is a machine prop and there is
  // nothing to split.
  let {
    children,
    id,
    dir,
    open = $bindable(),
    onOpenChange,
    ...props
  }: HoverCardRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createHoverCardMachine, () => ({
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
  const api = $derived.by(() => connectHoverCard(tracked(service), normalizeProps));
  provideHoverCardContext({ getApi: () => api, service });
</script>

{@render children?.()}
