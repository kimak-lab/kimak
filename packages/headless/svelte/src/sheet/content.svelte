<!--
  @component
  The sheet panel (`role="dialog"`), labelled by `SheetTitle` and described by `SheetDescription`. While open it starts the sheet behavior (dismissal, focus, and for a modal sheet the scroll lock and the inert page). Mounted while open, with `forceMount`, and until its exit animation finishes.
-->
<script lang="ts">
  import DialogContent from "../dialog/content.svelte";
  import type { SheetContentProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetContentProps = $props();
</script>

<DialogContent {...props} />
