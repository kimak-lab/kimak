<script lang="ts">
  import { Label, Switch } from "@kimak/ui-svelte";

  let checked = $state(false);
</script>

<Label>
  <Switch bind:checked />
  Bluetooth
</Label>
<p class="text-sm text-muted-foreground">Bluetooth is {checked ? "on" : "off"}.</p>
