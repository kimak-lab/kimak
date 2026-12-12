<script lang="ts">
  import { Input } from "../../input/index.js";
  import { Field, FieldError, FieldLabel } from "../index.js";

  let email = $state("");
</script>

<Field invalid={email !== "" && !email.includes("@")}>
  <FieldLabel>Email</FieldLabel>
  <Input type="email" bind:value={email} />
  <FieldError>Enter a valid email.</FieldError>
</Field>
<span data-testid="value">{email}</span>
