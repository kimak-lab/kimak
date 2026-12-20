<script lang="ts">
  import { useDropdownMenu } from "../index.js";

  const getDropdownMenu = useDropdownMenu();
  const menu = $derived(getDropdownMenu());
</script>

<output>
  {`${menu.open ? "open" : "closed"}:${menu.highlightedId === null ? "none" : "set"}`}
</output>
