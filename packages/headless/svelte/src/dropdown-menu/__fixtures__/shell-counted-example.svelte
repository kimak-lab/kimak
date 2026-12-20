<!-- A trigger, a positioner, and a content, each with a probe that reports every time the part
     derives its props again. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuTrigger,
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
    positioner: probe("positioner"),
    content: probe("content"),
  };
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuTrigger {...probes.trigger}>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner {...probes.positioner}>
      <DropdownMenuContent aria-label="Letters" {...probes.content}>
        <DropdownMenuItem>a</DropdownMenuItem>
        <DropdownMenuItem>b</DropdownMenuItem>
        <DropdownMenuItem>c</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
