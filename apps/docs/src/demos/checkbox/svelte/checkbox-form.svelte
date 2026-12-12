<script lang="ts">
  import { Button, Checkbox, Label } from "@kimak/ui-svelte";

  let submitted = $state("");

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submitted = JSON.stringify(Object.fromEntries(data));
  }
</script>

<form class="grid gap-4" onsubmit={handleSubmit} onreset={() => (submitted = "")}>
  <Label>
    <Checkbox name="terms" required />
    Accept the terms and conditions
  </Label>
  <Label>
    <Checkbox name="newsletter" value="weekly" defaultChecked />
    Send me the weekly newsletter
  </Label>
  <div class="flex gap-2">
    <Button type="submit">Submit</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </div>
  {#if submitted}
    <output class="text-sm text-muted-foreground">{submitted}</output>
  {/if}
</form>
