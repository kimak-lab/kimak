<!--
  @component
  The button that opens the alert dialog. It is the dialog trigger under the alert dialog scope.
-->
<script lang="ts">
  import DialogTrigger from "../dialog/trigger.svelte";
  import type { AlertDialogTriggerProps } from "./types.js";

  // Not destructured: `children` and `as` travel to the dialog part untouched.
  let props: AlertDialogTriggerProps = $props();
</script>

<DialogTrigger {...props} />
