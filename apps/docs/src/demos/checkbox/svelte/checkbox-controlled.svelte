<script lang="ts">
  import { Checkbox, Label, type CheckboxCheckedState } from "@kimak/ui-svelte";

  let checked = $state<CheckboxCheckedState>(false);
</script>

<Label>
  <Checkbox bind:checked />
  Show hidden files
</Label>
<p class="text-sm text-muted-foreground">Hidden files are {checked ? "shown" : "not shown"}.</p>
