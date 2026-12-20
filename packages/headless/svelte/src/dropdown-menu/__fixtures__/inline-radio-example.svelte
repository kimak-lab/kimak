<!-- A group whose callback is a new closure on every render of its parent, and that reads state
     the parent changes on every request. -->
<script lang="ts">
  import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from "../index.js";
  import Menu from "./menu.svelte";

  let { calls }: { calls: string[] } = $props();
  let value = $state("a");
  let renders = $state(0);
</script>

<Menu>
  <DropdownMenuRadioGroup
    {value}
    onValueChange={(next) => {
      calls.push(`${next}@${renders}`);
      value = next;
      renders += 1;
    }}
  >
    <DropdownMenuRadioItem value="a">a</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="b">b</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="c">c</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</Menu>
