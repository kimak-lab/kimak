<!-- Host attributes, refs, and handlers on the parts. -->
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

  let {
    onTriggerRef,
    onContentRef,
  }: {
    onTriggerRef: (node: HTMLElement | null) => void;
    onContentRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<SelectRoot defaultOpen>
  <SelectTrigger aria-label="Fruit" data-testid="trigger" class="trigger" ref={onTriggerRef} />
  <SelectPortal>
    <SelectPositioner class="positioner">
      <SelectContent data-testid="content" class="content" ref={onContentRef}>
        <SelectItem value="a" class="item"><SelectItemText>A</SelectItemText></SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
