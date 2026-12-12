<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel, NativeSelect } from "@kimak/ui-svelte";

  let country = $state("ID");
</script>

<Field invalid={country === ""} required class="max-w-sm">
  <FieldLabel>Country</FieldLabel>
  <NativeSelect bind:value={country} autocomplete="country">
    <option value="">Select a country</option>
    <option value="ID">Indonesia</option>
    <option value="JP">Japan</option>
    <option value="NL">Netherlands</option>
  </NativeSelect>
  <FieldDescription>Used to calculate shipping.</FieldDescription>
  <FieldError>Choose the country you ship to.</FieldError>
</Field>
