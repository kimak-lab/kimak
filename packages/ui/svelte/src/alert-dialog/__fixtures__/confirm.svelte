<script lang="ts">
  import { useAlertDialog } from "../index.js";

  const getAlertDialog = useAlertDialog();
</script>

<button type="button" onclick={() => getAlertDialog().setOpen(false)}>Confirm</button>
