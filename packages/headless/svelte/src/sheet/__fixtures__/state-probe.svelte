<script lang="ts">
  import { useSheet } from "../index.js";

  const getSheet = useSheet();
</script>

<span data-testid="state">{getSheet().open ? "open" : "closed"}</span>
