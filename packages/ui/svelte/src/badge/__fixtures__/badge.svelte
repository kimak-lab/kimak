<script lang="ts">
  import { Badge, type BadgeProps } from "../index.js";

  let { label = "New", ...props }: Omit<BadgeProps, "children"> & { label?: string } = $props();
</script>

<Badge {...props}>{label}</Badge>
