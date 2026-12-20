<!--
  @component
  Labels the alert dialog content. While it is rendered, the content's `aria-labelledby` points at it. An alert dialog needs one.
-->
<script lang="ts">
  import DialogTitle from "../dialog/title.svelte";
  import type { AlertDialogTitleProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogTitleProps = $props();
</script>

<DialogTitle {...props} />
