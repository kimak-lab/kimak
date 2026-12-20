<script lang="ts">
  import { Button, Label, RadioGroup, RadioGroupItem } from "@kimak/ui-svelte";

  let value = $state("comfortable");
</script>

<div class="grid gap-4">
  <RadioGroup aria-label="Density" bind:value>
    <Label>
      <RadioGroupItem value="default" />
      Default
    </Label>
    <Label>
      <RadioGroupItem value="comfortable" />
      Comfortable
    </Label>
    <Label>
      <RadioGroupItem value="compact" />
      Compact
    </Label>
  </RadioGroup>
  <p class="text-sm text-muted-foreground">Density: {value || "none"}.</p>
  <Button variant="outline" size="sm" class="w-fit" onclick={() => (value = "")}>Clear</Button>
</div>
