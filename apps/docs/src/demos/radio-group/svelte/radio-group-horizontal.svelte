<script lang="ts">
  import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-svelte";
</script>

<RadioGroup aria-label="Size" orientation="horizontal" defaultValue="md">
  <Label>
    <RadioGroupItem value="sm" />
    Small
  </Label>
  <Label>
    <RadioGroupItem value="md" />
    Medium
  </Label>
  <Label>
    <RadioGroupItem value="lg" />
    Large
  </Label>
</RadioGroup>
