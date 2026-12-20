<!--
  @component
  Describes the sheet content. While it is rendered, the content's `aria-describedby` points at it.
-->
<script lang="ts">
  import DialogDescription from "../dialog/description.svelte";
  import type { SheetDescriptionProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetDescriptionProps = $props();
</script>

<DialogDescription {...props} />
