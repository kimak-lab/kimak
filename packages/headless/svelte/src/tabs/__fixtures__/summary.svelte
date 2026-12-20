<script lang="ts">
  import { useTabs } from "../index.js";

  const getTabs = useTabs();
</script>

<output>{getTabs().value ?? "none"}</output>
