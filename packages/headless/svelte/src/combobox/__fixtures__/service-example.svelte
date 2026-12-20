<!-- A probe outside the list and one inside it, and a second combobox. -->
<script lang="ts">
  import type { ComboboxService } from "@kimak/core";
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    onService,
    onInnerService,
    onOtherService,
  }: {
    onService: (service: ComboboxService) => void;
    onInnerService: (service: ComboboxService) => void;
    onOtherService: (service: ComboboxService) => void;
  } = $props();
</script>

<ComboboxRoot defaultOpen>
  <ServiceProbe {onService} />
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ServiceProbe onService={onInnerService} />
        <ComboboxList aria-label="Fruits">
          <ComboboxItem value="apple"><ComboboxItemText>Apple</ComboboxItemText></ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
<ComboboxRoot>
  <ServiceProbe onService={onOtherService} />
  <ComboboxInput aria-label="Other" />
</ComboboxRoot>
