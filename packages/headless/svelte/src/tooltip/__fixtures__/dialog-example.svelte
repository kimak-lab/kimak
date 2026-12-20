<script lang="ts">
  import { Dialog } from "../../dialog/index.js";
  import Example from "./example.svelte";
</script>

<Dialog.Root>
  <Dialog.Trigger>Open dialog</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content>
      <Dialog.Title>Settings</Dialog.Title>
      <Example label="Info" text="More about settings" />
      <Dialog.Close>Close</Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
