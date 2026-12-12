<script lang="ts">
  import { Toggle, type ToggleProps } from "../index.js";

  let props: Omit<ToggleProps, "children"> = $props();
</script>

<Toggle aria-label="Bold" {...props}>B</Toggle>
