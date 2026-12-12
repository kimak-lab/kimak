<script lang="ts">
  import { Checkbox, Label } from "@kimak/ui-svelte";

  const id = $props.id();
</script>

<Checkbox {id} name="updates" />
<Label for={id}>Email me about product updates</Label>
