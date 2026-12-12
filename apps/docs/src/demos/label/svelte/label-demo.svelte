<script lang="ts">
  import { Input, Label } from "@kimak/ui-svelte";

  const id = $props.id();
</script>

<Label for={id}>Email</Label>
<Input {id} type="email" autocomplete="email" class="max-w-xs" />
