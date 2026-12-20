<!-- Host attributes, refs, and handlers on the trigger, the content, the item, and the positioner. -->
<script lang="ts">
  import { Select, SelectContent, SelectItem, SelectTrigger } from "../index.js";

  let {
    onTriggerRef,
    onContentRef,
    onItemRef,
    onclick,
  }: {
    onTriggerRef: (node: HTMLElement | null) => void;
    onContentRef: (node: HTMLElement | null) => void;
    onItemRef: (node: HTMLElement | null) => void;
    onclick: () => void;
  } = $props();
</script>

<Select>
  <SelectTrigger ref={onTriggerRef} class="trigger" data-testid="t" />
  <SelectContent
    ref={onContentRef}
    class="panel"
    positionerProps={{ class: "wrapper", "data-extra": "" }}
  >
    <SelectItem value="a" ref={onItemRef} class="row" {onclick}>A</SelectItem>
  </SelectContent>
</Select>
