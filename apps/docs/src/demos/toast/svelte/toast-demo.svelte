<script lang="ts">
  import { Button, toast, Toaster } from "@kimak/ui-svelte";
</script>

<Button
  variant="outline"
  onclick={() => toast({ title: "Event created", description: "Friday, January 8 at 9:00 AM" })}
>
  Show toast
</Button>
<Toaster />
