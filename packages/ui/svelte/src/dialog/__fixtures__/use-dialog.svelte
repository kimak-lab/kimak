<script lang="ts">
  import { Dialog } from "../index.js";
  import Confirm from "./confirm.svelte";
</script>

<Dialog>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <Dialog.Content showCloseButton={false} aria-label="Confirm">
    <Confirm />
  </Dialog.Content>
</Dialog>
