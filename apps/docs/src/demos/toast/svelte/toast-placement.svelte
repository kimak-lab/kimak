<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster({ placement: "top" });
  const toast = createToastFunction(toaster);
</script>

<Button variant="outline" onclick={() => toast.info("Placed at the top")}>Show toast</Button>
<Toaster {toaster} />
