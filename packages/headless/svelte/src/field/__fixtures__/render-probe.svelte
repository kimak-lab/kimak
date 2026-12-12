<script lang="ts">
  import { useField } from "../index.js";

  let { onRender }: { onRender: (controlId: string) => void } = $props();

  const getField = useField();
  // Recomputed on every field change, the way a part re-derives its props.
  const controlId = $derived.by(() => {
    const id = getField().control.id;
    onRender(id);
    return id;
  });
</script>

<span data-control-id={controlId}></span>
