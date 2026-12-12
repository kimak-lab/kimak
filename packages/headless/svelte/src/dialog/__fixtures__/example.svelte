<script lang="ts">
  import type { DialogProps } from "@kimak/core";
  import { Dialog } from "../index.js";

  let {
    withTitle = true,
    forceMount = false,
    ...rootProps
  }: DialogProps & { withTitle?: boolean; forceMount?: boolean } = $props();
</script>

<Dialog.Root {...rootProps}>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay {forceMount} />
    <Dialog.Content {forceMount}>
      <Dialog.Header>
        {#if withTitle}
          <Dialog.Title>Profile</Dialog.Title>
        {/if}
        <Dialog.Description>Change your name.</Dialog.Description>
      </Dialog.Header>
      <input aria-label="Name" />
      <Dialog.Footer>
        <Dialog.Close>Cancel</Dialog.Close>
        <button type="button">Save</button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
<button type="button">Outside</button>
