<script lang="ts">
  import { Avatar, type AvatarProps } from "../index.js";

  let { ...props }: Omit<AvatarProps, "children"> = $props();
</script>

<Avatar data-testid="root" {...props} />
