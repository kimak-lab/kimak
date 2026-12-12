<!-- A parent that hears every request and keeps its state: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { ToggleRoot } from "../index.js";

  let { onPressedChange }: { onPressedChange: (pressed: boolean) => void } = $props();
</script>

<ToggleRoot aria-label="Bold" bind:pressed={() => false, onPressedChange}>B</ToggleRoot>
