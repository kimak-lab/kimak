<script lang="ts">
  import { Field, FieldDescription, FieldLabel, Input } from "@kimak/ui-svelte";
</script>

<Field class="max-w-sm">
  <FieldLabel>Display name</FieldLabel>
  <Input autocomplete="nickname" />
  <FieldDescription>Shown next to your comments.</FieldDescription>
</Field>
