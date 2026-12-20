<!--
  @component
  The layout part that groups the action and the cancel button. It only lays them out.
-->
<script lang="ts">
  import DialogFooter from "../dialog/footer.svelte";
  import type { AlertDialogFooterProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogFooterProps = $props();
</script>

<DialogFooter {...props} />
