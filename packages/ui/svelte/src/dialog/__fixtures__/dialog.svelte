<script lang="ts">
  import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "../index.js";

  let {
    showCloseButton,
    closeLabel,
    defaultOpen,
  }: { showCloseButton?: boolean; closeLabel?: string; defaultOpen?: boolean } = $props();
</script>

<Dialog {defaultOpen}>
  <DialogTrigger>Edit profile</DialogTrigger>
  <DialogContent {showCloseButton} {closeLabel} class="panel">
    <DialogHeader>
      <DialogTitle>Profile</DialogTitle>
      <DialogDescription>Change your name.</DialogDescription>
    </DialogHeader>
    <input aria-label="Name" />
    <DialogFooter>
      <DialogClose>Cancel</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
