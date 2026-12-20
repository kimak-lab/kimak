<script lang="ts">
  import { useAccordion } from "../index.js";

  const getAccordion = useAccordion();
</script>

<output>{getAccordion().value.length}</output>
