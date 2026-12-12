<script lang="ts">
  import { Button, Label, Switch } from "@kimak/ui-svelte";

  let submitted = $state("");

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submitted = JSON.stringify(Object.fromEntries(data));
  }
</script>

<form class="grid gap-4" onsubmit={handleSubmit} onreset={() => (submitted = "")}>
  <Label>
    <Switch name="alerts" required />
    Security alerts
  </Label>
  <Label>
    <Switch name="digest" value="weekly" defaultChecked />
    Weekly digest
  </Label>
  <div class="flex gap-2">
    <Button type="submit">Save</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </div>
  {#if submitted}
    <output class="text-sm text-muted-foreground">{submitted}</output>
  {/if}
</form>
