<!-- A select inside a field. -->
<script lang="ts">
  import { Field, FieldDescription, FieldError, FieldLabel } from "../../field/index.js";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../index.js";
  import { fruits } from "./fruits.js";
</script>

<Field invalid required>
  <FieldLabel>Fruit</FieldLabel>
  <Select items={fruits}>
    <SelectTrigger>
      <SelectValue placeholder="Pick a fruit" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="apple">Apple</SelectItem>
    </SelectContent>
  </Select>
  <FieldDescription>Pick one.</FieldDescription>
  <FieldError>Pick a fruit.</FieldError>
</Field>
