<!-- The example combobox in a form that records what it submits. -->
<script lang="ts">
  import type { ComponentProps } from "svelte";
  import Example from "./example.svelte";

  let {
    onSubmit,
    ...props
  }: ComponentProps<typeof Example> & { onSubmit: (entries: Array<[string, unknown]>) => void } =
    $props();
</script>

<form
  aria-label="Order"
  onsubmit={(event) => {
    event.preventDefault();
    onSubmit([...new FormData(event.currentTarget).entries()]);
  }}
>
  <Example name="fruit" {...props} />
  <button type="submit">Order</button>
</form>
