<script lang="ts">
  import { useField } from "../index.js";

  const getField = useField();
</script>

<span data-testid="state">{getField().invalid ? "invalid" : "valid"}</span>
