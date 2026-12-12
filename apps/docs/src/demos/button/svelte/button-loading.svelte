<script lang="ts">
  import { Button } from "@kimak/ui-svelte";

  let saving = $state(false);

  function save() {
    saving = true;
    window.setTimeout(() => (saving = false), 1200);
  }
</script>

<Button loading>Saving</Button>
<Button loading={saving} onPress={save}>Save</Button>
