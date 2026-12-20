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
  import { connectDialog, createDialogMachine, dialogVariant } from "@kimak/core";
  import { useDirection } from "../direction.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideDialogContext } from "./context.js";
  import type { DialogRootProps } from "./types.js";

  // The root renders no element, so every prop but `children` and `variant` is a machine
  // prop and there is nothing to split. `variant` is destructured away, so it never reaches
  // the machine.
  let {
    children,
    id,
    dir,
    variant = dialogVariant,
    open = $bindable(),
    onOpenChange,
    ...props
  }: DialogRootProps = $props();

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
  // The parts read the api, so connecting it under the variant here covers every one of them.
  const api = $derived.by(() => connectDialog(tracked(service), normalizeProps, variant));
  provideDialogContext({ getApi: () => api, getVariant: () => variant, service });
</script>

{@render children?.()}
