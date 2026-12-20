<!-- Two forms, and a select outside both that joins one by id. -->
<script lang="ts">
  import Example from "./example.svelte";

  let { form = "one" }: { form?: string } = $props();
</script>

<form id="one" aria-label="One"></form>
<form id="two" aria-label="Two"></form>
<Example name="fruit" {form} defaultValue="apple" />
