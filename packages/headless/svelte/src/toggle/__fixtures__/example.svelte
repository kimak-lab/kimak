<script lang="ts">
  import { ToggleRoot } from "../index.js";
  import type { ToggleRootProps } from "../types.js";

  let props: Omit<ToggleRootProps, "children"> = $props();
</script>

<ToggleRoot aria-label="Bold" {...props}>B</ToggleRoot>
