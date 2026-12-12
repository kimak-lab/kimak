<script lang="ts">
  import {
    FieldContent,
    FieldControl,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldRoot,
  } from "../index.js";
</script>

<FieldRoot invalid disabled>
  <FieldControl type="checkbox" />
  <FieldContent data-testid="content">
    <FieldLabel>Accept terms</FieldLabel>
    <FieldDescription>You can withdraw at any time.</FieldDescription>
    <FieldError>You must accept the terms.</FieldError>
  </FieldContent>
</FieldRoot>
