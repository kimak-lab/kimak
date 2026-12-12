<script lang="ts">
  import { Checkbox, Label } from "@kimak/ui-svelte";
</script>

<Label>
  <Checkbox name="sync" disabled />
  Sync contacts
</Label>
<Label>
  <Checkbox name="terms" defaultChecked readOnly />
  Terms accepted
</Label>
