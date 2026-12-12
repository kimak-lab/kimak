<script lang="ts">
  import { useToggleGroup } from "../index.js";

  const getToggleGroup = useToggleGroup();
</script>

<output>{getToggleGroup().value.join(",") || "none"}</output>
