<script lang="ts">
  import { useRadioGroup } from "../index.js";

  const getRadioGroup = useRadioGroup();
</script>

<svg data-testid="mark" data-value={getRadioGroup().value}></svg>
