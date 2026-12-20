<script lang="ts">
  import { useTooltip } from "../index.js";

  const getTooltip = useTooltip();
</script>

<span data-testid="state">{getTooltip().open ? "open" : "closed"}</span>
