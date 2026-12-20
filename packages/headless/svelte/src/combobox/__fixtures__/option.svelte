<!-- One option with its text and its indicator. -->
<script lang="ts">
  import { ComboboxItem, ComboboxItemIndicator, ComboboxItemText } from "../index.js";

  let {
    value,
    label,
    disabled = false,
  }: { value: string; label: string; disabled?: boolean } = $props();
</script>

<ComboboxItem {value} {disabled}>
  <ComboboxItemText>{label}</ComboboxItemText>
  <ComboboxItemIndicator />
</ComboboxItem>
