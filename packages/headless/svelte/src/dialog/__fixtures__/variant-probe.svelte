<script lang="ts">
  import { useDialogVariant } from "../index.js";

  const getVariant = useDialogVariant();
</script>

<span data-testid="role">{getVariant().role}</span>
