<!-- A list rendered into a container of the caller. -->
<script lang="ts">
  import { Select, SelectContent, SelectItem, SelectTrigger } from "../index.js";

  let { container }: { container: HTMLElement } = $props();
</script>

<Select>
  <SelectTrigger aria-label="Size" />
  <SelectContent {container}>
    <SelectItem value="a">A</SelectItem>
  </SelectContent>
</Select>
