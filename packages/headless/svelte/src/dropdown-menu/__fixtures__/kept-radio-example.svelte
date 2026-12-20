<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from "../index.js";
  import Menu from "./menu.svelte";

  let { onValueChange }: { onValueChange: (value: string) => void } = $props();
</script>

<Menu>
  <DropdownMenuRadioGroup bind:value={() => "small", onValueChange}>
    <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</Menu>
