<script lang="ts">
  import { useFieldControl } from "../index.js";

  const getField = useFieldControl();
</script>

<span data-testid="binding">{JSON.stringify(getField())}</span>
