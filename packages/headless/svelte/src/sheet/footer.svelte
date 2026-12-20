<!--
  @component
  The layout part that groups the actions of the sheet. It only lays them out.
-->
<script lang="ts">
  import DialogFooter from "../dialog/footer.svelte";
  import type { SheetFooterProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetFooterProps = $props();
</script>

<DialogFooter {...props} />
