<!-- Four items, each with a probe that reports every time the item derives its props again. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
  } from "../index.js";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const names = ["a", "b", "c", "d"];
  // An item reads every consumer prop when it merges them into its part props, so this getter
  // runs once per derivation of that item's props, and at no other time.
  const probes = Object.fromEntries(
    names.map((name) => [
      name,
      {
        get "data-probe"() {
          onCompute(name);
          return undefined;
        },
      },
    ]),
  );
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="Letters">
        {#each names as name (name)}
          <DropdownMenuItem {...probes[name]}>{name}</DropdownMenuItem>
        {/each}
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
