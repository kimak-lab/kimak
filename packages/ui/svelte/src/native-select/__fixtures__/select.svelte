<script lang="ts">
  import { NativeSelect, type NativeSelectProps } from "../index.js";

  let props: Omit<NativeSelectProps, "children"> = $props();
</script>

<NativeSelect {...props}>
  <option value="id">Indonesia</option>
  <option value="jp">Japan</option>
  <optgroup label="Europe">
    <option value="nl">Netherlands</option>
  </optgroup>
</NativeSelect>
