<script lang="ts">
  import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
    Button,
    buttonAttrs,
  } from "@kimak/ui-svelte";

  let open = $state(false);
  let deleting = $state(false);

  function setOpen(next: boolean) {
    if (!deleting) open = next;
  }

  async function remove() {
    deleting = true;
    // Stands in for the request.
    await new Promise((resolve) => window.setTimeout(resolve, 1500));
    deleting = false;
    open = false;
  }
</script>

<AlertDialog bind:open={() => open, setOpen}>
  <AlertDialogTrigger {...buttonAttrs({ variant: "outline" })}>Delete project</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete this project?</AlertDialogTitle>
      <AlertDialogDescription>
        This deletes the project and all its files for good. You cannot undo it.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <Button variant="destructive" loading={deleting} onPress={remove}>Delete project</Button>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
