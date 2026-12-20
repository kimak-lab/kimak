<script lang="ts">
  import { useCollapsible } from "../index.js";

  const getCollapsible = useCollapsible();
</script>

<button type="button" onclick={() => getCollapsible().setOpen(true)}>Programmatic</button>
