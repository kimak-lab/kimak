<!--
  @component
  The dropdown menu. Owns the open state and provides it, with its variant, to the other parts.
  It renders no element of its own and does not follow the highlight. Supports `bind:open` next
  to `onOpenChange`. A `DropdownMenuSub` inside creates the machine of a submenu.

  ```svelte
  <DropdownMenuRoot>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuPositioner>
        <DropdownMenuContent>
          <DropdownMenuItem onclick={copy}>Copy</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPositioner>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
  ```
-->
<script lang="ts">
  import { connectDropdownMenu, createDropdownMenuMachine, dropdownMenuVariant } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideDropdownMenuContext } from "./context.js";
  import type { DropdownMenuRootProps } from "./types.js";

  // The root renders no element, so every prop but `children` and `variant` is a machine prop
  // and there is nothing to split. `variant` is destructured away, so it never reaches the
  // machine.
  let {
    children,
    id,
    dir,
    variant = dropdownMenuVariant,
    open = $bindable(),
    onOpenChange,
    ...props
  }: DropdownMenuRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createDropdownMenuMachine, () => ({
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
  // Only `useDropdownMenu` consumers read this: the parts connect the plain service themselves,
  // each from the slice it renders, so the root never follows the highlight on their behalf. A
  // `$derived` nobody reads is never computed.
  const api = $derived.by(() => connectDropdownMenu(tracked(service), normalizeProps, variant));
  provideDropdownMenuContext({ getApi: () => api, getVariant: () => variant, service });
</script>

{@render children?.()}
