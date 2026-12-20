<!-- The parts composed onto other elements with `as`. The input renders a static element, so it
     has no `as`. -->
<script lang="ts">
  import {
    ComboboxClear,
    ComboboxContent,
    ComboboxControl,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    ComboboxTrigger,
  } from "../index.js";
</script>

<ComboboxRoot id="fruit" defaultOpen defaultValue={["plum"]}>
  <ComboboxControl as="section">
    <ComboboxInput aria-label="Fruit" data-extra="input" />
    <ComboboxClear aria-label="Clear" as="a" href="#clear" />
    <ComboboxTrigger aria-label="Open" as="span" role="button" />
  </ComboboxControl>
  <ComboboxPortal>
    <ComboboxPositioner as="section">
      <ComboboxContent as="article">
        <ComboboxList aria-label="Fruits" as="ul">
          <ComboboxItem value="plum" as="li">
            <ComboboxItemText as="b">Plum</ComboboxItemText>
            <ComboboxItemIndicator as="i" />
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
