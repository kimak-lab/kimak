<script lang="ts">
  import { Button, Label, Slider } from "@kimak/ui-svelte";

  const thumbNames = ["Minimum price", "Maximum price"];
  const id = $props.id();
  let submitted = $state("");

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submitted = Array.from(data, ([name, value]) => `${name}=${value}`).join(", ");
  }
</script>

<form class="grid w-full max-w-sm gap-5" onsubmit={handleSubmit} onreset={() => (submitted = "")}>
  <div class="grid gap-3">
    <Label {id}>Volume</Label>
    <Slider aria-labelledby={id} name="volume" defaultValue={[50]} />
  </div>
  <div class="grid gap-3">
    <span class="text-sm font-medium">Price range</span>
    <Slider
      name="price"
      defaultValue={[20, 80]}
      thumbProps={(index) => ({ "aria-label": thumbNames[index] })}
    />
  </div>
  <div class="flex gap-2">
    <Button type="submit">Save</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </div>
  {#if submitted}
    <output class="text-sm text-muted-foreground">{submitted}</output>
  {/if}
</form>
