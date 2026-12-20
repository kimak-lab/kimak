<!-- An item and a trigger composed onto links with `as="a"`. -->
<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
  } from "../index.js";

  let { onclick, disabled = false }: { onclick: (event: MouseEvent) => void; disabled?: boolean } =
    $props();
</script>

<SelectRoot defaultOpen>
  <SelectTrigger as="a" href="/fruit" aria-label="Fruit" data-testid="custom" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <SelectItem value="docs" as="a" href="/docs" {disabled} {onclick}>
          <SelectItemText>Docs</SelectItemText>
        </SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
