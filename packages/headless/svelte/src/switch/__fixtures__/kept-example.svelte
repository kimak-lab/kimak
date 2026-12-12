<!-- A parent that hears every request and keeps its state: a function binding whose getter only
     follows the `checked` prop of this fixture. -->
<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";

  let {
    checked = false,
    onCheckedChange,
  }: { checked?: boolean; onCheckedChange: (checked: boolean) => void } = $props();
</script>

<form aria-label="Settings">
  <SwitchRoot aria-label="Wi-Fi" name="wifi" bind:checked={() => checked, onCheckedChange}>
    <SwitchThumb />
  </SwitchRoot>
  <button type="reset">Reset</button>
</form>
