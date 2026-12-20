<!-- `bind:open` on the combobox, with the state shown and a button that opens it from outside. -->
<script lang="ts">
  import Example from "./example.svelte";

  let open = $state(false);
</script>

<Example bind:open />
<output>{open ? "open" : "closed"}</output>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
