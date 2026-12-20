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
    AlertDialogTrigger,
    type AlertDialogActionProps,
    type AlertDialogCancelProps,
  } from "../index.js";

  let {
    defaultOpen,
    onAction,
    actionProps = {},
    cancelProps = {},
  }: {
    defaultOpen?: boolean;
    onAction?: () => void;
    actionProps?: AlertDialogActionProps;
    cancelProps?: AlertDialogCancelProps;
  } = $props();
</script>

<AlertDialog {defaultOpen}>
  <AlertDialogTrigger>Delete account</AlertDialogTrigger>
  <AlertDialogContent class="panel">
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
      <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel {...cancelProps}>Keep</AlertDialogCancel>
      <AlertDialogAction onclick={onAction} {...actionProps}>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
