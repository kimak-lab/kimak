<!--
  @component
  The dialog root. Owns the open state and renders no element. Supports
  `bind:open` next to `onOpenChange`. Use it with `DialogTrigger` and
  `DialogContent`; the parts are also reachable as `Dialog.Trigger`,
  `Dialog.Content`, and so on.

  ```svelte
  <Dialog>
    <DialogTrigger>Edit profile</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Change how others see you.</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose>Cancel</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
  ```
-->
<script lang="ts">
  import { DialogRoot, type DialogRootProps } from "@kimak/headless-svelte";

  let { open = $bindable(), children, ...props }: DialogRootProps = $props();
</script>

<DialogRoot bind:open {...props}>
  {@render children?.()}
</DialogRoot>
