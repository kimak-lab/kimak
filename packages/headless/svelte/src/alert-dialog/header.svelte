<!--
  @component
  The layout part that groups the title and the description. It only lays them out.
-->
<script lang="ts">
  import DialogHeader from "../dialog/header.svelte";
  import type { AlertDialogHeaderProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogHeaderProps = $props();
</script>

<DialogHeader {...props} />
