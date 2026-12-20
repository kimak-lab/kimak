<!-- The nested menu with `bind:open` on its "More" submenu, on a variable that starts `false`, or
     undefined with `unset`. -->
<script lang="ts">
  import NestedExample from "./nested-example.svelte";

  let { onOpenChange, unset = false }: { onOpenChange: (open: boolean) => void; unset?: boolean } =
    $props();
  // svelte-ignore state_referenced_locally
  let open = $state<boolean | undefined>(unset ? undefined : false);
</script>

<NestedExample bind:moreOpen={open} moreProps={{ onOpenChange }} />
<output>{String(open)}</output>
