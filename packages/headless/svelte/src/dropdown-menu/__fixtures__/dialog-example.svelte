<!-- The example menu inside a modal dialog. -->
<script lang="ts">
  import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../../dialog/index.js";
  import Example from "./example.svelte";

  let { onAction }: { onAction?: (name: string) => void } = $props();
</script>

<DialogRoot>
  <DialogTrigger>Edit</DialogTrigger>
  <DialogPortal>
    <DialogContent aria-label="Profile">
      <Example {onAction} />
    </DialogContent>
  </DialogPortal>
</DialogRoot>
