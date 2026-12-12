<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel, Textarea } from "@kimak/ui-svelte";

  const MAX = 160;

  let bio = $state("");
</script>

<Field invalid={bio.length > MAX} class="max-w-sm">
  <FieldLabel>Bio</FieldLabel>
  <Textarea placeholder="Tell us a little about yourself" bind:value={bio} />
  <FieldDescription>{bio.length} of {MAX} characters.</FieldDescription>
  <FieldError>Shorten your bio to {MAX} characters or fewer.</FieldError>
</Field>
