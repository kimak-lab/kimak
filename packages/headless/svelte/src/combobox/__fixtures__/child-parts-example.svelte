<!-- `bind:open` on a root whose control and list are other components, and a button that toggles
     the state from outside. -->
<script lang="ts">
  import { ComboboxRoot } from "../index.js";
  import ChildContent from "./child-content.svelte";
  import ChildControl from "./child-control.svelte";

  let open = $state(false);
</script>

<button type="button" onclick={() => (open = !open)}>External</button>
<ComboboxRoot bind:open>
  <ChildControl />
  <ChildContent />
</ComboboxRoot>
