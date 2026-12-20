<!--
  @component
  The root of a submenu. It renders no element: it creates the machine of the submenu, linked to
  the menu around it, and provides it to the parts inside as their menu. Put a
  `DropdownMenuSubTrigger` and a `DropdownMenuSubContent` inside, in a menu content or in another
  submenu's content. Supports `bind:open` next to `onOpenChange`.

  The submenu takes the `dir` and the variant of the menu around it; its `modal`, `closeOnEscape`,
  and `closeOnInteractOutside` are the root's.

  ```svelte
  <DropdownMenuSub>
    <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
    <DropdownMenuPortal>
      <DropdownMenuSubPositioner>
        <DropdownMenuSubContent>…</DropdownMenuSubContent>
      </DropdownMenuSubPositioner>
    </DropdownMenuPortal>
  </DropdownMenuSub>
  ```
-->
<script lang="ts">
  import { connectDropdownMenu, createDropdownMenuMachine, splitProps } from "@kimak/core";
  import { dropdownMenuSpec } from "@kimak/spec";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideDropdownMenuContext, useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuSubProps } from "./types.js";

  // `open` and its callback are destructured on their own, so the keys that remain are the other
  // machine props of a submenu.
  const SUB_MACHINE_KEYS = Object.keys(dropdownMenuSpec.parts.sub.props).filter(
    (key) => key !== "open" && key !== "onOpenChange",
  ) as ("defaultOpen" | "sideOffset" | "alignOffset" | "collisionPadding" | "loopFocus")[];

  let { children, open = $bindable(), onOpenChange, ...props }: DropdownMenuSubProps = $props();
  const { service: parent, getVariant } = useDropdownMenuContext();

  // SSR-stable and unique per `idPrefix`: the ids of the sub trigger and the sub content derive
  // from it.
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  // The submenu shares the direction of the menu around it, and follows it when it changes.
  const getParentDir = useSelector(parent, (snapshot) => snapshot.props.dir ?? "ltr");
  const service = useMachine(createDropdownMenuMachine, () => ({
    ...splitProps(props, SUB_MACHINE_KEYS)[0],
    id: uid,
    dir: getParentDir(),
    parent,
    open,
    onOpenChange: (next: boolean) => {
      // Always written back, so `bind:open` also works on a variable that starts undefined.
      open = next;
      onOpenChange?.(next);
    },
  }));
  const api = $derived.by(() =>
    connectDropdownMenu(tracked(service), normalizeProps, getVariant()),
  );
  // The parts inside see the submenu as their menu.
  provideDropdownMenuContext({ getApi: () => api, getVariant, service });
</script>

{@render children?.()}
