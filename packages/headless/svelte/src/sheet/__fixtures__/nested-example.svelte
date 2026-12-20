<script lang="ts">
  import { Dialog } from "../../dialog/index.js";
  import { Sheet } from "../index.js";
</script>

<Sheet.Root>
  <Sheet.Trigger>Open sheet</Sheet.Trigger>
  <Sheet.Portal>
    <Sheet.Content aria-label="Outer sheet">
      <Dialog.Root>
        <Dialog.Trigger>Open dialog</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Content aria-label="Inner dialog">
            <Sheet.Root>
              <Sheet.Trigger>Open nested sheet</Sheet.Trigger>
              <Sheet.Portal>
                <Sheet.Content aria-label="Nested sheet" />
              </Sheet.Portal>
            </Sheet.Root>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Sheet.Content>
  </Sheet.Portal>
</Sheet.Root>
