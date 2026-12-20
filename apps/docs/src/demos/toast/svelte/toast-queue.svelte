<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster({ max: 3 });
  const toast = createToastFunction(toaster);

  function showMany() {
    for (let index = 1; index <= 6; index += 1) {
      toast({ title: `Message ${index}`, duration: 3000 });
    }
  }
</script>

<Button variant="outline" onclick={showMany}>Show six toasts</Button>
<Toaster {toaster} />
