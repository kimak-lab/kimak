<!--
  @component
  Labels the sheet content. While it is rendered, the content's `aria-labelledby` points at it.
-->
<script lang="ts">
  import DialogTitle from "../dialog/title.svelte";
  import type { SheetTitleProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetTitleProps = $props();
</script>

<DialogTitle {...props} />
