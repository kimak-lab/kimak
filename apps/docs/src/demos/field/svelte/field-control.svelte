<script lang="ts">
  import { Field, FieldControl, FieldDescription, FieldLabel, inputAttrs } from "@kimak/ui-svelte";
</script>

<Field class="max-w-sm">
  <FieldLabel>Country</FieldLabel>
  <FieldControl as="select" name="country" {...inputAttrs()}>
    <option value="id">Indonesia</option>
    <option value="jp">Japan</option>
    <option value="nl">Netherlands</option>
  </FieldControl>
  <FieldDescription>Used to calculate shipping.</FieldDescription>
</Field>
