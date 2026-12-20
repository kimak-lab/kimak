<script lang="ts">
  import { useSheet } from "../index.js";

  const getSheet = useSheet();
</script>

<button type="button" onclick={() => getSheet().setOpen(false)}>Apply</button>
