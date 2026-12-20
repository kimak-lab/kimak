<!--
  @component
  Describes the alert dialog content. While it is rendered, the content's `aria-describedby` points at it.
-->
<script lang="ts">
  import DialogDescription from "../dialog/description.svelte";
  import type { AlertDialogDescriptionProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogDescriptionProps = $props();
</script>

<DialogDescription {...props} />
