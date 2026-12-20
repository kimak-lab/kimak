<!-- The example combobox inside a form named "Order" that has a submit and a reset button. The
     submit is recorded and prevented. The combobox submits under the name "fruit". -->
<script lang="ts">
  import type { ComponentProps } from "svelte";
  import Example from "./example.svelte";

  let {
    onSubmit,
    value = $bindable(),
    ...rest
  }: ComponentProps<typeof Example> & { onSubmit?: (event: SubmitEvent) => void } = $props();
</script>

<form
  aria-label="Order"
  onsubmit={(event) => {
    event.preventDefault();
    onSubmit?.(event);
  }}
>
  <Example name="fruit" bind:value {...rest} />
  <button type="submit">Send</button>
  <button type="reset">Reset</button>
</form>
