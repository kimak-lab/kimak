<!-- A trigger, a value, a positioner, a content, and a group, each with a probe that reports
     every time the part derives its props again. -->
<script lang="ts">
  import {
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectItemText,
    SelectLabel,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
    SelectValue,
  } from "../index.js";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = {
    trigger: probe("trigger"),
    value: probe("value"),
    positioner: probe("positioner"),
    content: probe("content"),
    group: probe("group"),
  };
</script>

<SelectRoot defaultOpen modal={false} defaultValue="a" items={[{ value: "a", label: "a" }]}>
  <SelectTrigger aria-label="Letters" {...probes.trigger}>
    <SelectValue {...probes.value} />
  </SelectTrigger>
  <SelectPortal>
    <SelectPositioner {...probes.positioner}>
      <SelectContent {...probes.content}>
        <SelectGroup {...probes.group}>
          <SelectLabel>Letters</SelectLabel>
          <SelectItem value="a"><SelectItemText>a</SelectItemText></SelectItem>
          <SelectItem value="b"><SelectItemText>b</SelectItemText></SelectItem>
          <SelectItem value="c"><SelectItemText>c</SelectItemText></SelectItem>
        </SelectGroup>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
