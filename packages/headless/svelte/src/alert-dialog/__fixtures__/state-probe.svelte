<script lang="ts">
  import { useAlertDialog } from "../index.js";

  const getAlertDialog = useAlertDialog();
</script>

<span data-testid="state">{getAlertDialog().open ? "open" : "closed"}</span>
