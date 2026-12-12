<script lang="ts">
  import {
    Checkbox,
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
  } from "@kimak/ui-svelte";
</script>

<Field orientation="horizontal" invalid required class="max-w-sm">
  <Checkbox name="terms" />
  <FieldContent>
    <FieldLabel>Accept the terms and conditions</FieldLabel>
    <FieldDescription>You can withdraw your consent at any time.</FieldDescription>
    <FieldError>Accept the terms to create an account.</FieldError>
  </FieldContent>
</Field>
