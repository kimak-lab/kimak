<script lang="ts">
  import { Dialog, type DialogRootProps } from "../index.js";

  let { variant, ...rootProps }: DialogRootProps = $props();
</script>

<Dialog.Root {variant} {...rootProps}>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Profile</Dialog.Title>
        <Dialog.Description>Change your name.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close>Cancel</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
