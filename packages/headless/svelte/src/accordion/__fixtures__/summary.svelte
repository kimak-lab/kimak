<script lang="ts">
  import { useAccordion } from "../index.js";

  const getAccordion = useAccordion();
</script>

<output>{getAccordion().value.join(",") || "none"}</output>
