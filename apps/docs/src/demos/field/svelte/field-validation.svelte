<script lang="ts">
  import { Field, FieldError, FieldLabel, Input } from "@kimak/ui-svelte";

  const EMAIL = /^\S+@\S+\.\S+$/;

  let email = $state("");
  let touched = $state(false);
  const invalid = $derived(touched && !EMAIL.test(email));
</script>

<Field {invalid} required class="max-w-sm">
  <FieldLabel>Email</FieldLabel>
  <Input type="email" autocomplete="email" bind:value={email} onblur={() => (touched = true)} />
  <FieldError>Enter an email address like name@example.com.</FieldError>
</Field>
