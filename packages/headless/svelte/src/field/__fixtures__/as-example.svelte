<script lang="ts">
  import { FieldControl, FieldError, FieldLabel, FieldRoot } from "../index.js";
</script>

<FieldRoot invalid>
  <FieldLabel>Bio</FieldLabel>
  <FieldControl as="textarea" data-testid="bio" />
  <FieldError>Too long.</FieldError>
</FieldRoot>
