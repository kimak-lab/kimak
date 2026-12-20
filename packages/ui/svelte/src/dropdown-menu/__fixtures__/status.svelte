<script lang="ts">
  import { useDropdownMenu } from "../index.js";

  const getDropdownMenu = useDropdownMenu();
</script>

<output>{getDropdownMenu().open ? "open" : "closed"}</output>
