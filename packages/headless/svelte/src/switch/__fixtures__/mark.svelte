<script lang="ts">
  import { useSwitch } from "../index.js";

  const getSwitch = useSwitch();
  const checked = $derived(getSwitch().checked);
</script>

<span data-testid="mark">{String(checked)}</span>
