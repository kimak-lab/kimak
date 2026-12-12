<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel } from "../../field/index.js";
  import { NativeSelect } from "../index.js";

  let {
    invalid,
    required,
    disabled,
    readOnly,
    ownDisabled,
  }: {
    invalid?: boolean;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    ownDisabled?: boolean;
  } = $props();
</script>

<Field {invalid} {required} {disabled} {readOnly}>
  <FieldLabel>Country</FieldLabel>
  <NativeSelect disabled={ownDisabled}>
    <option value="id">Indonesia</option>
    <option value="jp">Japan</option>
  </NativeSelect>
  <FieldDescription>Where you live.</FieldDescription>
  <FieldError>Pick a country.</FieldError>
</Field>
