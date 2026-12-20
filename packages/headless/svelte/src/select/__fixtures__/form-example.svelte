<!-- A form that records what it would submit, around the example select, with a reset button. -->
<script lang="ts">
  import type { ComponentProps } from "svelte";
  import Example from "./example.svelte";

  let {
    onSubmit,
    value = $bindable(),
    ...rootProps
  }: ComponentProps<typeof Example> & { onSubmit?: () => void } = $props();
</script>

<form
  aria-label="Order"
  onsubmit={(event) => {
    event.preventDefault();
    onSubmit?.();
  }}
>
  <Example name="fruit" bind:value {...rootProps} />
  <button type="reset">Reset</button>
</form>
