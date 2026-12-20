<script lang="ts">
  import { useSelect } from "../index.js";

  const getSelect = useSelect();
</script>

<output>{getSelect().valueLabel ?? "nothing"}</output>
