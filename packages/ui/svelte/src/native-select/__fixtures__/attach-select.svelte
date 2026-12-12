<script lang="ts">
  import { NativeSelect } from "../index.js";

  let { onNode }: { onNode: (node: HTMLSelectElement) => void } = $props();
</script>

<NativeSelect
  {@attach (node) => onNode(node as HTMLSelectElement)}
  aria-label="Country"
  name="country"
  class="w-48"
  rootProps={{ class: "w-full", id: "wrapper" }}
>
  <option value="id">Indonesia</option>
</NativeSelect>
