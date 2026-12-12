<script lang="ts">
  import { Label, Switch } from "@kimak/ui-svelte";
</script>

<Label>
  <Switch name="sync" disabled />
  Sync contacts
</Label>
<Label>
  <Switch name="backup" defaultChecked readOnly />
  Backup enabled by your administrator
</Label>
