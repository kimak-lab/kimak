<script lang="ts">
  import { Label, Switch } from "@kimak/ui-svelte";

  const id = $props.id();
</script>

<Switch {id} name="wifi" defaultChecked />
<Label for={id}>Wi-Fi</Label>
