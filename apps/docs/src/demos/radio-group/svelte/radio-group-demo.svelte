<script lang="ts">
  import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-svelte";
</script>

<RadioGroup aria-label="Density" defaultValue="comfortable">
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
