<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);

  function archive() {
    toast({
      title: "Message archived",
      action: { label: "Undo", onClick: () => toast("Message restored") },
    });
  }
</script>

<Button variant="outline" onclick={archive}>Archive message</Button>
<Toaster {toaster} />
