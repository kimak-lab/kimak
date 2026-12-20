<!-- Reads the combobox through `useCombobox` and shows its state. -->
<script lang="ts">
  import { useCombobox } from "../index.js";

  const getCombobox = useCombobox();
  const status = $derived.by(() => {
    const { open, value, inputValue, highlightedValue, filtering, getValueLabel } = getCombobox();
    return `${open ? "open" : "closed"}:${value.map(getValueLabel).join("+") || "none"}:${inputValue || "-"}:${highlightedValue ?? "none"}:${filtering}`;
  });
</script>

<output>{status}</output>
