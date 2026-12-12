<script lang="ts">
  import { useCheckbox } from "../index.js";

  const getCheckbox = useCheckbox();
</script>

<svg data-testid="mark" data-state={String(getCheckbox().checked)}></svg>
