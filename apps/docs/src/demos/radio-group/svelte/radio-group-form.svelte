<script lang="ts">
  import { Button, Label, RadioGroup, RadioGroupItem } from "@kimak/ui-svelte";

  const id = $props.id();
  let submitted = $state("");

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submitted = JSON.stringify(Object.fromEntries(data));
  }
</script>

<form class="grid gap-4" onsubmit={handleSubmit} onreset={() => (submitted = "")}>
  <div class="grid gap-3">
    <Label {id}>Delivery speed</Label>
    <RadioGroup aria-labelledby={id} name="delivery" required>
      <Label>
        <RadioGroupItem value="standard" />
        Standard
      </Label>
      <Label>
        <RadioGroupItem value="express" />
        Express
      </Label>
    </RadioGroup>
  </div>
  <div class="flex gap-2">
    <Button type="submit">Order</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </div>
  {#if submitted}
    <output class="text-sm text-muted-foreground">{submitted}</output>
  {/if}
</form>
