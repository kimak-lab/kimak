<script lang="ts">
  import { useDialog } from "../index.js";

  const getDialog = useDialog();
</script>

<span data-testid="state">{getDialog().open ? "open" : "closed"}</span>
