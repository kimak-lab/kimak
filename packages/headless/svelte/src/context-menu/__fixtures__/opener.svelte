<script lang="ts">
  import { useContextMenu } from "../index.js";

  const getContextMenu = useContextMenu();
</script>

<button type="button" onclick={() => getContextMenu().setOpen(true, { point: { x: 12, y: 34 } })}>
  Open at point
</button>
