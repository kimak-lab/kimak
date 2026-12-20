<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);

  function save(succeeds: boolean): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(
        () => (succeeds ? resolve() : reject(new Error("The server is not reachable"))),
        1500,
      );
    });
  }

  function saveWithToast(succeeds: boolean) {
    toast
      .promise(save(succeeds), {
        loading: "Saving…",
        success: "Changes saved",
        error: (error) => ({
          title: "Could not save",
          description: error instanceof Error ? error.message : undefined,
        }),
      })
      // `promise()` rejects like the promise it wraps. The toast already shows the error.
      .catch(() => {});
  }
</script>

<Button variant="outline" onclick={() => saveWithToast(true)}>Save</Button>
<Button variant="outline" onclick={() => saveWithToast(false)}>Save and fail</Button>
<Toaster {toaster} />
