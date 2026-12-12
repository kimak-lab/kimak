<script lang="ts">
  import { Input } from "../../input/index.js";
  import { Field, FieldDescription, FieldError, FieldLabel, type FieldProps } from "../index.js";

  let props: Omit<FieldProps, "children"> = $props();
</script>

<Field {...props}>
  <FieldLabel>Email</FieldLabel>
  <Input type="email" />
  <FieldDescription>We never share it.</FieldDescription>
  <FieldError>Enter a valid email.</FieldError>
</Field>
