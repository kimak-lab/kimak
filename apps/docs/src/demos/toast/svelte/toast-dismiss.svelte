<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);

  function show() {
    toast({ id: "draft", title: "Draft saved", duration: Infinity });
    toast({ title: "Reminder set", duration: Infinity });
  }
</script>

<Button variant="outline" onclick={show}>Show toasts</Button>
<Button variant="outline" onclick={() => toast.dismiss("draft")}>Dismiss the draft toast</Button>
<Button variant="outline" onclick={() => toast.dismiss()}>Dismiss all</Button>
<Toaster {toaster} />
