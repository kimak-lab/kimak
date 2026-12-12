<!-- Two forms, and a switch outside both that joins one by id. -->
<script lang="ts">
  import { SwitchRoot, SwitchThumb } from "../index.js";

  let { form = "settings" }: { form?: string } = $props();
</script>

<form id="settings" aria-label="Settings"><button type="reset">Reset settings</button></form>
<form id="profile" aria-label="Profile"><button type="reset">Reset profile</button></form>
<SwitchRoot aria-label="Wi-Fi" name="wifi" {form}>
  <SwitchThumb />
</SwitchRoot>
