<script lang="ts">
  import { Avatar, AvatarFallback, AvatarImage, type AvatarProps } from "../index.js";

  let { ...props }: Omit<AvatarProps, "children"> = $props();
</script>

<Avatar data-testid="root" {...props}>
  <AvatarImage src="https://example.test/jane.png" alt="Jane Doe" data-testid="image" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>
