<script lang="ts">
  import { RadioGroup, RadioGroupItem } from "../index.js";
  import Mark from "./mark.svelte";
</script>

<RadioGroup aria-label="Density" defaultValue="default">
  <RadioGroupItem value="default" aria-label="Default">
    <Mark />
  </RadioGroupItem>
</RadioGroup>
