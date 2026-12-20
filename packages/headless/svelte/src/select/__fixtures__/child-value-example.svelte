<!-- `bind:value` on a root whose trigger and list are other components, and a button that
     changes the value from outside. -->
<script lang="ts">
  import { SelectRoot } from "../index.js";
  import ChildContent from "./child-content.svelte";
  import ChildTrigger from "./child-trigger.svelte";

  let current = $state("a");
</script>

<button type="button" onclick={() => (current = "b")}>External</button>
<SelectRoot bind:value={current} defaultOpen modal={false}>
  <ChildTrigger />
  <ChildContent />
</SelectRoot>
