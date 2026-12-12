<script lang="ts">
  import { useToggle } from "../index.js";

  const getToggle = useToggle();
</script>

<span data-testid="icon">{getToggle().pressed ? "on" : "off"}</span>
