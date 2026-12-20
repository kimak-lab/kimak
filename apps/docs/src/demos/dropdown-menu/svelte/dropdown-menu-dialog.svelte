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
    buttonAttrs,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@kimak/ui-svelte";

  let confirmOpen = $state(false);
  let deleted = $state(false);
</script>

<DropdownMenu>
  <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>report.pdf</DropdownMenuTrigger>
  <DropdownMenuContent class="w-40">
    <DropdownMenuItem>Rename</DropdownMenuItem>
    <DropdownMenuItem>Duplicate</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" onclick={() => (confirmOpen = true)}>
      Delete…
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
<AlertDialog bind:open={confirmOpen}>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete report.pdf?</AlertDialogTitle>
      <AlertDialogDescription>
        The file is deleted for good. You cannot undo it.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive" onclick={() => (deleted = true)}>
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
<p class="text-sm text-muted-foreground">The file is {deleted ? "deleted" : "kept"}.</p>
