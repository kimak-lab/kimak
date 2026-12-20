<script lang="ts">
  import { useAccordion } from "../index.js";

  const getAccordion = useAccordion();
</script>

<button type="button" onclick={() => getAccordion().setValue(["a"])}>Programmatic</button>
