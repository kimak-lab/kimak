<!--
  @component
  The button that opens the sheet. It is the dialog trigger under the sheet scope.
-->
<script lang="ts">
  import DialogTrigger from "../dialog/trigger.svelte";
  import type { SheetTriggerProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: SheetTriggerProps = $props();
</script>

<DialogTrigger {...props} />
