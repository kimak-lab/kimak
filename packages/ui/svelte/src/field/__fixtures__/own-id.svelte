<script lang="ts">
  import { Input } from "../../input/index.js";
  import { Textarea } from "../../textarea/index.js";
  import { Field, FieldLabel } from "../index.js";
</script>

<Field>
  <FieldLabel>Email</FieldLabel>
  <Input id="email" type="email" />
</Field>
<Field>
  <FieldLabel>Bio</FieldLabel>
  <Textarea id="bio" />
</Field>
