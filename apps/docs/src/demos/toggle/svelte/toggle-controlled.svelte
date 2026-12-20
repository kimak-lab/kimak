<script lang="ts">
  import { Toggle } from "@kimak/ui-svelte";

  let pressed = $state(false);
</script>

<Toggle variant="outline" bind:pressed>Bold</Toggle>
<p class="text-sm text-muted-foreground">Bold is {pressed ? "on" : "off"}.</p>
