<!-- `bind:open` on a variable that starts undefined, so the menu starts from its own default. -->
<script lang="ts">
  import Example from "./example.svelte";

  let open = $state<boolean | undefined>(undefined);
</script>

<Example bind:open />
<output>{String(open)}</output>
