<!-- A select whose label is read through `useSelect`. -->
<script lang="ts">
  import { Select, SelectContent, SelectItem, SelectTrigger } from "../index.js";
  import { fruits } from "./fruits.js";
  import Status from "./status.svelte";
</script>

<Select items={fruits}>
  <SelectTrigger aria-label="Fruit" />
  <Status />
  <SelectContent>
    <SelectItem value="plum">Plum</SelectItem>
  </SelectContent>
</Select>
