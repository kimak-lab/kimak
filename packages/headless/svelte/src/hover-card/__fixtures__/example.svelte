<script lang="ts">
  import { HoverCard } from "../index.js";
  import type { HoverCardRootProps } from "../types.js";

  let {
    label = "Profile",
    forceMount = false,
    withArrow = false,
    onLinkClick,
    open = $bindable(),
    ...rootProps
  }: Omit<HoverCardRootProps, "children"> & {
    label?: string;
    forceMount?: boolean;
    withArrow?: boolean;
    onLinkClick?: () => void;
  } = $props();
</script>

<HoverCard.Root bind:open {...rootProps}>
  <HoverCard.Trigger href="#profile">{label}</HoverCard.Trigger>
  <HoverCard.Portal>
    <HoverCard.Positioner {forceMount}>
      <HoverCard.Content {forceMount}>
        <p>Ada Lovelace, mathematician</p>
        <a
          href="#ada"
          onclick={(event) => {
            event.preventDefault();
            onLinkClick?.();
          }}
        >
          Full profile
        </a>
        {#if withArrow}
          <HoverCard.Arrow />
        {/if}
      </HoverCard.Content>
    </HoverCard.Positioner>
  </HoverCard.Portal>
</HoverCard.Root>
<button type="button">Outside</button>
