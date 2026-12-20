<script lang="ts">
  import {
    Button,
    Field,
    FieldLabel,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@kimak/ui-svelte";

  let submitted = $state("");

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submitted = JSON.stringify(Object.fromEntries(data));
  }
</script>

<form class="grid w-56 gap-4" onsubmit={handleSubmit} onreset={() => (submitted = "")}>
  <Field>
    <FieldLabel>Fruit</FieldLabel>
    <Select name="fruit" required>
      <SelectTrigger>
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="blueberry">Blueberry</SelectItem>
      </SelectContent>
    </Select>
  </Field>
  <div class="flex gap-2">
    <Button type="submit">Submit</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </div>
  {#if submitted}
    <output class="text-sm text-muted-foreground">{submitted}</output>
  {/if}
</form>
