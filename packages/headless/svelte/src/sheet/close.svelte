<!--
  @component
  A button that closes the sheet and returns focus to the trigger. Left empty, the Tailwind recipe draws a cross in it; give it an accessible name with `aria-label` then.
-->
<script lang="ts">
  import DialogClose from "../dialog/close.svelte";
  import type { SheetCloseProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetCloseProps = $props();
</script>

<DialogClose {...props} />
