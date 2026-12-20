<!-- The example select inside a modal dialog. -->
<script lang="ts">
  import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../../dialog/index.js";
  import Example from "./example.svelte";

  let { onValueChange }: { onValueChange?: (value: string) => void } = $props();
</script>

<DialogRoot>
  <DialogTrigger>Edit</DialogTrigger>
  <DialogPortal>
    <DialogContent aria-label="Profile">
      <Example {onValueChange} />
    </DialogContent>
  </DialogPortal>
</DialogRoot>
