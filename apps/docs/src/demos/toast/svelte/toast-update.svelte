<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);

  function upload() {
    const id = toast.loading("Uploading… 0%", { description: "report.pdf" });
    let progress = 0;
    const timer = setInterval(() => {
      progress += 25;
      if (progress < 100) {
        toast.update(id, { title: `Uploading… ${progress}%` });
        return;
      }
      clearInterval(timer);
      toast.update(id, { type: "success", title: "Upload complete" });
    }, 700);
  }
</script>

<Button variant="outline" onclick={upload}>Upload file</Button>
<Toaster {toaster} />
