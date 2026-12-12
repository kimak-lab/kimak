<!-- Two forms, and a slider outside both that joins one by id. -->
<script lang="ts">
  import Example from "./example.svelte";

  let { form = "settings" }: { form?: string } = $props();
</script>

<form id="settings" aria-label="Settings"><button type="reset">Reset settings</button></form>
<form id="profile" aria-label="Profile"><button type="reset">Reset profile</button></form>
<Example name="volume" {form} defaultValue={[40]} />
