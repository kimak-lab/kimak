<!-- One option with its text and its indicator. -->
<script lang="ts">
  import { SelectItem, SelectItemIndicator, SelectItemText } from "../index.js";

  let {
    value,
    label,
    disabled = false,
  }: { value: string; label: string; disabled?: boolean } = $props();
</script>

<SelectItem {value} {disabled}>
  <SelectItemText>{label}</SelectItemText>
  <SelectItemIndicator />
</SelectItem>
