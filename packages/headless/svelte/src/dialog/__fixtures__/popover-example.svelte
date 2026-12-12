<script lang="ts">
  import { Portal } from "../../index.js";
  import { Popover } from "../../popover/index.js";
  import { Dialog } from "../index.js";
</script>

<Dialog.Root>
  <Dialog.Trigger>Open dialog</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Content aria-label="Settings">
      <Popover.Root>
        <Popover.Trigger>Density</Popover.Trigger>
        <Portal>
          <Popover.Positioner>
            <Popover.Content aria-label="Density options">
              <button type="button">Compact</button>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
