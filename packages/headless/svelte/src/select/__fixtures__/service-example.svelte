<!-- A probe outside the list and one inside it, and a second select. -->
<script lang="ts">
  import type { SelectService } from "@kimak/core";
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
  } from "../index.js";
  import ServiceProbe from "./service-probe.svelte";

  let {
    onService,
    onInnerService,
    onOtherService,
  }: {
    onService: (service: SelectService) => void;
    onInnerService: (service: SelectService) => void;
    onOtherService: (service: SelectService) => void;
  } = $props();
</script>

<SelectRoot defaultOpen>
  <ServiceProbe {onService} />
  <SelectTrigger aria-label="Fruit" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        <ServiceProbe onService={onInnerService} />
        <SelectItem value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
<SelectRoot>
  <ServiceProbe onService={onOtherService} />
  <SelectTrigger aria-label="Other" />
</SelectRoot>
