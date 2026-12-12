<script lang="ts">
  import { Kbd, type KbdProps } from "../index.js";

  let { label = "Esc", ...props }: Omit<KbdProps, "children"> & { label?: string } = $props();
</script>

<Kbd {...props}>{label}</Kbd>
