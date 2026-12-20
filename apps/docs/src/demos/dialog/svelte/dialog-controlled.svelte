<script lang="ts">
  import {
    Button,
    buttonAttrs,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@kimak/ui-svelte";

  let open = $state(false);
  let archived = $state(false);

  function archive() {
    archived = true;
    open = false;
  }
</script>

<Dialog bind:open>
  <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Archive project</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Archive this project?</DialogTitle>
      <DialogDescription>You can restore it from the archive at any time.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
      <Button onclick={archive}>Archive</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
<p class="text-sm text-muted-foreground">
  The project is {archived ? "archived" : "active"}. The dialog is {open ? "open" : "closed"}.
</p>
