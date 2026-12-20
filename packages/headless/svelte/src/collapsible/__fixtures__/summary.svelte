<script lang="ts">
  import { useCollapsible } from "../index.js";

  const getCollapsible = useCollapsible();
</script>

<output>{getCollapsible().open ? "open" : "closed"}</output>
