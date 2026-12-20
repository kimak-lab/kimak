<!-- The example combobox inside a modal dialog. -->
<script lang="ts">
  import { DialogContent, DialogPortal, DialogRoot, DialogTrigger } from "../../dialog/index.js";
  import Example from "./example.svelte";

  let {
    onValueChange,
    defaultValue,
  }: { onValueChange?: (value: string[]) => void; defaultValue?: string[] } = $props();
</script>

<DialogRoot>
  <DialogTrigger>Edit</DialogTrigger>
  <DialogPortal>
    <DialogContent aria-label="Profile">
      <Example {onValueChange} {defaultValue} />
    </DialogContent>
  </DialogPortal>
</DialogRoot>
