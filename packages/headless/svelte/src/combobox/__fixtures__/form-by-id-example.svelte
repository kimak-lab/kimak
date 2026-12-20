<!-- Two forms and a combobox outside both that joins one of them through the `form` prop. -->
<script lang="ts">
  import Example from "./example.svelte";

  let { form, forms = ["order"] }: { form: string; forms?: string[] } = $props();
</script>

{#each forms as id (id)}
  <form {id} aria-label={id}></form>
{/each}
<Example name="fruit" {form} multiple defaultValue={["apple"]} />
