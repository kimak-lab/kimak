<script lang="ts">
  import { AlertDialog } from "../index.js";
  import StateProbe from "./state-probe.svelte";
</script>

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete account</AlertDialog.Trigger>
  <StateProbe />
</AlertDialog.Root>
