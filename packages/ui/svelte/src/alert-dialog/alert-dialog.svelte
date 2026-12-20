<!--
  @component
  The alert dialog root. Owns the open state and renders no element. Supports
  `bind:open` next to `onOpenChange`. Use it with `AlertDialogTrigger` and
  `AlertDialogContent`; the parts are also reachable as `AlertDialog.Trigger`,
  `AlertDialog.Content`, and so on.

  Use it for a decision that interrupts the user. It is modal, focus starts on
  `AlertDialogCancel`, and a press outside does not close it.

  ```svelte
  <AlertDialog>
    <AlertDialogTrigger>Delete account</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction variant="destructive" onclick={remove}>Delete</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
  ```
-->
<script lang="ts">
  import { AlertDialogRoot, type AlertDialogRootProps } from "@kimak/headless-svelte/alert-dialog";

  /** Props of `AlertDialog`: the alert dialog machine props (`open`, …) and the parts. */
  export type AlertDialogProps = AlertDialogRootProps;

  let { open = $bindable(), children, ...props }: AlertDialogProps = $props();
</script>

<AlertDialogRoot bind:open {...props}>
  {@render children?.()}
</AlertDialogRoot>
