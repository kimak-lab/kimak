<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kimak/ui-svelte";

  let username = $state("");
  const invalid = $derived(!/^[a-z0-9_]*$/.test(username));
</script>

<Field {invalid} class="max-w-sm">
  <FieldLabel>Username</FieldLabel>
  <Input autocomplete="username" bind:value={username} />
  <FieldDescription>Lowercase letters, numbers, and underscores.</FieldDescription>
  <FieldError>Remove spaces, capitals, and symbols other than underscores.</FieldError>
</Field>
