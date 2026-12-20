<!-- Three radio items, each with a probe that reports every time the item derives its props
     again, in a group whose callback a button replaces. The fixture hands the group props that
     change on their own state, so nothing else is invalidated. -->
<script lang="ts">
  import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from "../index.js";
  import Menu from "./menu.svelte";

  let { onCompute }: { onCompute: (value: string) => void } = $props();

  const values = ["a", "b", "c"];
  // An item reads every consumer prop when it merges them into its part props, so this getter
  // runs once per derivation of that item's props, and at no other time.
  const probes = Object.fromEntries(
    values.map((item) => [
      item,
      {
        get "data-probe"() {
          onCompute(item);
          return undefined;
        },
      },
    ]),
  );

  let onValueChange = $state((_value: string) => {});
</script>

<Menu modal={false}>
  <DropdownMenuRadioGroup value="a" {onValueChange}>
    {#each values as item (item)}
      <DropdownMenuRadioItem value={item} {...probes[item]}>{item}</DropdownMenuRadioItem>
    {/each}
  </DropdownMenuRadioGroup>
</Menu>
<button type="button" onclick={() => (onValueChange = (_value: string) => {})}>
  Replace callback
</button>
