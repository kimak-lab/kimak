<!-- The sugar root and parts reached through the static members of `Combobox`. -->
<script lang="ts">
  import { Combobox } from "../index.js";
</script>

<Combobox.Root items={[{ value: "plum", label: "Plum" }]}>
  <Combobox.Input aria-label="Fruit" />
  <Combobox.Content>
    <Combobox.List aria-label="Fruits">
      <Combobox.Group>
        <Combobox.Label>Stone fruit</Combobox.Label>
        <Combobox.Item value="plum">Plum</Combobox.Item>
      </Combobox.Group>
      <Combobox.Separator />
    </Combobox.List>
    <Combobox.Empty forceMount>None</Combobox.Empty>
  </Combobox.Content>
</Combobox.Root>
