<!-- `bind:inputValue` on a root whose input is another component, and a button that changes the
     text from outside. -->
<script lang="ts">
  import { ComboboxRoot } from "../index.js";
  import ChildInput from "./child-input.svelte";

  let text = $state("one");
</script>

<button type="button" onclick={() => (text = "two")}>External</button>
<ComboboxRoot bind:inputValue={text}>
  <ChildInput />
</ComboboxRoot>
