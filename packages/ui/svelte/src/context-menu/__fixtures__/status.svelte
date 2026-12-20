<script lang="ts">
  import { useContextMenu } from "../index.js";

  const getContextMenu = useContextMenu();
</script>

<output>{getContextMenu().open ? "open" : "closed"}</output>
