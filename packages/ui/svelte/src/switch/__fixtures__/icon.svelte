<script lang="ts">
  import { useSwitch } from "../index.js";

  const getSwitch = useSwitch();
</script>

<svg data-testid="icon" data-state={String(getSwitch().checked)}></svg>
