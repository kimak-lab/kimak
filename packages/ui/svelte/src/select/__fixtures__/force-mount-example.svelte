<!-- A list that stays in the DOM while closed. -->
<script lang="ts">
  import { Select, SelectContent, SelectItem, SelectTrigger } from "../index.js";
</script>

<Select>
  <SelectTrigger aria-label="Size" />
  <SelectContent forceMount>
    <SelectItem value="a">A</SelectItem>
  </SelectContent>
</Select>
