<!-- `bind:open` on a root whose trigger and list are other components, and a button that toggles
     the state from outside. -->
<script lang="ts">
  import { SelectRoot } from "../index.js";
  import ChildContent from "./child-content.svelte";
  import ChildTrigger from "./child-trigger.svelte";

  let open = $state(false);
</script>

<button type="button" onclick={() => (open = !open)}>External</button>
<SelectRoot bind:open modal={false}>
  <ChildTrigger />
  <ChildContent />
</SelectRoot>
