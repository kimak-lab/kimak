<script lang="ts">
  import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
    Switch,
  } from "@kimak/ui-svelte";
</script>

<Field orientation="horizontal" invalid required class="max-w-sm">
  <Switch name="two-factor" />
  <FieldContent>
    <FieldLabel>Two-factor authentication</FieldLabel>
    <FieldDescription>Ask for a code when you sign in on a new device.</FieldDescription>
    <FieldError>Turn on two-factor authentication to continue.</FieldError>
  </FieldContent>
</Field>
