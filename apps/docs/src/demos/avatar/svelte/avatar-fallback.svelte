<script lang="ts">
  import { Avatar, AvatarFallback, AvatarImage } from "@kimak/ui-svelte";
</script>

<Avatar role="img" aria-label="Jane Doe">
  <AvatarImage src="/missing-photo.png" alt="Jane Doe" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>
