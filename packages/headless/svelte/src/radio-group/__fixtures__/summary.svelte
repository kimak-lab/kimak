<script lang="ts">
  import { useRadioGroup } from "../index.js";

  const getRadioGroup = useRadioGroup();
</script>

<output>{getRadioGroup().value || "none"}</output>
