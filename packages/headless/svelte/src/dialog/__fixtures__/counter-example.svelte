<script lang="ts">
  import { Dialog } from "../index.js";

  let {
    onTriggerRef,
    onContentRef,
  }: {
    onTriggerRef: (node: HTMLElement | null) => void;
    onContentRef: (node: HTMLElement | null) => void;
  } = $props();
  let count = $state(0);
</script>

<Dialog.Root defaultOpen>
  <Dialog.Trigger ref={onTriggerRef}>Edit profile</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content ref={onContentRef} aria-label="Counter">
      <button type="button" onclick={() => (count += 1)}>Count {count}</button>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
