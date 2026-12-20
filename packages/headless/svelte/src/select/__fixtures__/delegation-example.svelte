<!-- Consumer handlers that report `currentTarget`: Svelte delegates `click`, `keydown`, and
     `pointermove` to the root, and the machine's handlers find their item by `currentTarget`
     (`data-value`) and their content by `currentTarget`, so the element a handler was written on
     must be what it reads. -->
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

  let { onEvent }: { onEvent: (name: string, event: Event) => void } = $props();
  const report = (name: string) => (event: Event) => onEvent(name, event);
</script>

<SelectRoot defaultOpen>
  <SelectTrigger aria-label="Fruit" onkeydown={report("trigger:keydown")} />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent
        aria-label="Fruit"
        onkeydown={report("content:keydown")}
        onfocus={report("content:focus")}
      >
        <SelectItem
          value="apple"
          onclick={report("apple:click")}
          onpointermove={report("apple:pointermove")}
          onpointerleave={report("apple:pointerleave")}
          onfocus={report("apple:focus")}
        >
          <SelectItemText>Apple</SelectItemText>
        </SelectItem>
        <SelectItem value="plum"><SelectItemText>Plum</SelectItemText></SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
