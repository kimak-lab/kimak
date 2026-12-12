<!--
  @component
  The dialog. Owns the open state and provides it to the other parts. It
  renders no element of its own. Supports `bind:open` next to `onOpenChange`.

  ```svelte
  <DialogRoot>
    <DialogTrigger>Edit profile</DialogTrigger>
    <DialogPortal>
      <DialogOverlay />
      <DialogContent>…</DialogContent>
    </DialogPortal>
  </DialogRoot>
  ```
-->
<script lang="ts">
  import { connectDialog, createDialogMachine } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useMachine } from "../use-machine.svelte.js";
  import { provideDialogContext } from "./context.js";
  import type { DialogRootProps } from "./types.js";

  // The root renders no element, so every prop but `children` is a machine
  // prop and there is nothing to split.
  let { children, id, dir, open = $bindable(), onOpenChange, ...props }: DialogRootProps = $props();

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const service = useMachine(createDialogMachine, () => ({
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
  const api = $derived(connectDialog(service, normalizeProps));
  provideDialogContext({ getApi: () => api, service });
</script>

{@render children?.()}
