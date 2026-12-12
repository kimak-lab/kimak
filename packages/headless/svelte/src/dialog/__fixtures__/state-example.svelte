<script lang="ts">
  import { Dialog } from "../index.js";
  import StateProbe from "./state-probe.svelte";
</script>

<Dialog.Root>
  <Dialog.Trigger>Edit profile</Dialog.Trigger>
  <StateProbe />
</Dialog.Root>
