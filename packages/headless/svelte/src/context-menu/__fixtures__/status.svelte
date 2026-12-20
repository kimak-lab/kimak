<script lang="ts">
  import { useContextMenu } from "../index.js";

  const getContextMenu = useContextMenu();
  const menu = $derived(getContextMenu());
  const point = $derived(menu.anchorPoint ? `${menu.anchorPoint.x},${menu.anchorPoint.y}` : "none");
</script>

<output>
  {`${menu.open ? "open" : "closed"}:${menu.highlightedId === null ? "none" : "set"}:${point}`}
</output>
