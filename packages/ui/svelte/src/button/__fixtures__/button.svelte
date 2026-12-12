<script lang="ts">
  import { Button, type ButtonProps } from "../index.js";

  let props: Omit<ButtonProps, "children"> = $props();
</script>

<Button {...props}>Save</Button>
