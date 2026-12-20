<script lang="ts">
  import { AlertDialog } from "../index.js";

  let {
    onTriggerRef,
    onContentRef,
    onCancelRef,
  }: {
    onTriggerRef: (node: HTMLElement | null) => void;
    onContentRef: (node: HTMLElement | null) => void;
    onCancelRef: (node: HTMLElement | null) => void;
  } = $props();
  let count = $state(0);
</script>

<AlertDialog.Root defaultOpen>
  <AlertDialog.Trigger ref={onTriggerRef}>Delete account</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Content ref={onContentRef} aria-label="Counter">
      <AlertDialog.Cancel ref={onCancelRef}>Keep</AlertDialog.Cancel>
      <button type="button" onclick={() => (count += 1)}>Count {count}</button>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
