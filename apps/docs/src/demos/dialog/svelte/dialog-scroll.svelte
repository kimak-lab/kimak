<script lang="ts">
  import {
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

  const sections = Array.from({ length: 12 }, (_, index) => index + 1);
</script>

<Dialog>
  <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Read the terms</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Terms of service</DialogTitle>
      <DialogDescription>Scroll to read all twelve sections.</DialogDescription>
    </DialogHeader>
    <!-- A scrolling region must take focus so the keyboard can scroll it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      role="region"
      aria-label="Terms of service"
      tabindex="0"
      class="max-h-60 overflow-y-auto rounded-md p-2 text-sm"
    >
      {#each sections as section (section)}
        <p class="mb-3">
          {section}. You keep ownership of what you create. We store it only to run the service for
          you, and we remove it within thirty days after you delete your account.
        </p>
      {/each}
    </div>
    <DialogFooter>
      <DialogClose {...buttonAttrs()}>Accept</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
