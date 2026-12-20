<script lang="ts">
  import { Field, FieldDescription, FieldLabel, Slider } from "@kimak/ui-svelte";
</script>

<Field class="max-w-sm">
  <FieldLabel>Volume</FieldLabel>
  <Slider name="volume" defaultValue={[50]} />
  <FieldDescription>Applies to every room.</FieldDescription>
</Field>
