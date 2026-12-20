<!-- The nested menu whose "More" submenu is kept open by its parent: a function binding whose
     getter never changes. -->
<script lang="ts">
  import NestedExample from "./nested-example.svelte";

  let { onOpenChange }: { onOpenChange: (open: boolean) => void } = $props();
</script>

<NestedExample defaultOpen bind:moreOpen={() => true, onOpenChange} />
