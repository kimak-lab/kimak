<script lang="ts">
  import { Avatar, AvatarFallback, AvatarImage, Button } from "@kimak/ui-svelte";

  const photo =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='slateblue'/%3E%3Ccircle cx='20' cy='16' r='7' fill='white' opacity='.85'/%3E%3Cellipse cx='20' cy='38' rx='13' ry='11' fill='white' opacity='.85'/%3E%3C/svg%3E";

  let src = $state<string>();
  let status = $state("idle");
</script>

<Avatar onStatusChange={(next) => (status = next)}>
  <AvatarImage {src} alt="Jane Doe" />
  <AvatarFallback>JD</AvatarFallback>
</Avatar>
<span class="w-28 text-sm">Status: {status}</span>
<Button variant="outline" size="sm" onclick={() => (src = photo)}>Picture</Button>
<Button variant="outline" size="sm" onclick={() => (src = "/missing-photo.png")}>Broken URL</Button>
<Button variant="outline" size="sm" onclick={() => (src = undefined)}>No source</Button>
