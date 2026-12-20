<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);
</script>

<Button variant="outline" onclick={() => toast("Event created")}>Default</Button>
<Button variant="outline" onclick={() => toast.success("Changes saved")}>Success</Button>
<Button variant="outline" onclick={() => toast.error("Could not save the changes")}>Error</Button>
<Button variant="outline" onclick={() => toast.warning("Storage is almost full")}>Warning</Button>
<Button variant="outline" onclick={() => toast.info("A new version is available")}>Info</Button>
<Button variant="outline" onclick={() => toast.loading("Syncing…", { duration: 4000 })}>
  Loading
</Button>
<Toaster {toaster} />
