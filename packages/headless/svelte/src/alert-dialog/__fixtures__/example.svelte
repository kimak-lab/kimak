<script lang="ts">
  import type { AlertDialogProps } from "@kimak/core";
  import { AlertDialog } from "../index.js";

  let {
    withTitle = true,
    forceMount = false,
    onAction,
    ...rootProps
  }: AlertDialogProps & {
    withTitle?: boolean;
    forceMount?: boolean;
    onAction?: () => void;
  } = $props();
</script>

<AlertDialog.Root {...rootProps}>
  <AlertDialog.Trigger>Delete account</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Overlay {forceMount} />
    <AlertDialog.Content {forceMount}>
      <AlertDialog.Header>
        {#if withTitle}
          <AlertDialog.Title>Are you sure?</AlertDialog.Title>
        {/if}
        <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
      </AlertDialog.Header>
      <AlertDialog.Footer>
        <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
        <AlertDialog.Action onclick={onAction}>Delete</AlertDialog.Action>
      </AlertDialog.Footer>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
<button type="button">Outside</button>
