<script lang="ts">
  import { useCheckbox } from "../index.js";

  const getCheckbox = useCheckbox();
  const checked = $derived(getCheckbox().checked);
</script>

<span data-testid="mark">{checked === "indeterminate" ? "-" : String(checked)}</span>
