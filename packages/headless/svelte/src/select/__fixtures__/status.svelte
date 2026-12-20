<script lang="ts">
  import { useSelect } from "../index.js";

  const getSelect = useSelect();
  const select = $derived(getSelect());
</script>

<output>
  {`${select.open ? "open" : "closed"}:${select.value || "none"}:${select.valueLabel ?? "-"}:${select.highlightedValue ?? "none"}`}
</output>
