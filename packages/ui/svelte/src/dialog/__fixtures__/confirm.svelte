<script lang="ts">
  import { useDialog } from "../index.js";

  const getDialog = useDialog();
</script>

<button type="button" onclick={() => getDialog().setOpen(false)}>Confirm</button>
