<script lang="ts">
  import { useToaster } from "../index.js";

  const toaster = useToaster();
</script>

<button type="button" onclick={() => toaster.dismiss()}>Clear all</button>
