<script lang="ts">
  import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    Button,
  } from "@kimak/ui-svelte";

  let open = $state(false);
  let removed = $state(0);
</script>

<Button variant="outline" onPress={() => (open = true)}>Remove file</Button>
<AlertDialog bind:open>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Remove this file?</AlertDialogTitle>
      <AlertDialogDescription>
        The file moves to the trash. You can restore it for 30 days.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep file</AlertDialogCancel>
      <AlertDialogAction onclick={() => (removed += 1)}>Remove</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
<p class="text-sm text-muted-foreground">
  Files removed: {removed}. The dialog is {open ? "open" : "closed"}.
</p>
