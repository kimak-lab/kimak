<script lang="ts">
  import { NativeSelect } from "@kimak/ui-svelte";

  let department = $state("design");
</script>

<NativeSelect bind:value={department} aria-label="Department">
  <optgroup label="Engineering">
    <option value="frontend">Frontend</option>
    <option value="backend">Backend</option>
  </optgroup>
  <optgroup label="Product">
    <option value="design">Design</option>
    <option value="research">Research</option>
  </optgroup>
</NativeSelect>
