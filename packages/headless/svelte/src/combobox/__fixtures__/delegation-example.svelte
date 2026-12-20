<!-- Consumer handlers that report `currentTarget`: Svelte delegates `input`, `keydown`, `click`,
     `pointerdown`, `mousedown`, and `pointermove` to the root, and the machine's handlers read
     `currentTarget` (the input, the control, the buttons, and the items through `data-value`), so
     the element a handler was written on must be what it reads. -->
<script lang="ts">
  import {
    ComboboxClear,
    ComboboxContent,
    ComboboxControl,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    ComboboxTrigger,
  } from "../index.js";

  let { onEvent }: { onEvent: (name: string, event: Event) => void } = $props();
  const report = (name: string) => (event: Event) => onEvent(name, event);
</script>

<ComboboxRoot id="fruit">
  <ComboboxControl
    onpointerdown={report("control:pointerdown")}
    onmousedown={report("control:mousedown")}
  >
    <ComboboxInput
      aria-label="Fruit"
      oninput={report("input:input")}
      onkeydown={report("input:keydown")}
      onclick={report("input:click")}
      onfocus={report("input:focus")}
      onblur={report("input:blur")}
    />
    <ComboboxClear
      aria-label="Clear"
      forceMount
      onclick={report("clear:click")}
      onpointerdown={report("clear:pointerdown")}
    />
    <ComboboxTrigger
      aria-label="Open"
      onclick={report("trigger:click")}
      onpointerdown={report("trigger:pointerdown")}
      onmousedown={report("trigger:mousedown")}
    />
  </ComboboxControl>
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent onpointerdown={report("content:pointerdown")}>
        <ComboboxList aria-label="Fruits">
          <ComboboxItem
            value="apple"
            onclick={report("apple:click")}
            onpointermove={report("apple:pointermove")}
            onpointerleave={report("apple:pointerleave")}
          >
            <ComboboxItemText>Apple</ComboboxItemText>
          </ComboboxItem>
          <ComboboxItem value="plum"><ComboboxItemText>Plum</ComboboxItemText></ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
