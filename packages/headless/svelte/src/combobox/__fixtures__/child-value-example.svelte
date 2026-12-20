<!-- `bind:value` on a root whose input and list are other components, and a button that changes
     the value from outside. -->
<script lang="ts">
  import { ComboboxRoot } from "../index.js";
  import ChildContent from "./child-content.svelte";
  import ChildInput from "./child-input.svelte";

  let current = $state(["a"]);
  const items = [
    { value: "a", label: "a" },
    { value: "b", label: "b" },
  ];
</script>

<button type="button" onclick={() => (current = ["b"])}>External</button>
<ComboboxRoot bind:value={current} {items} defaultOpen>
  <ChildInput />
  <ChildContent />
</ComboboxRoot>
