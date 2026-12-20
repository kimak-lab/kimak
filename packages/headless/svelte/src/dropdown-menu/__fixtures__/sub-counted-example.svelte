<!-- Items of a menu and of its submenu, each with a probe that reports every time the part
     derives its props again. -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubPositioner,
    DropdownMenuSubTrigger,
  } from "../index.js";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = {
    copy: probe("copy"),
    more: probe("more"),
    save: probe("save"),
    print: probe("print"),
    paste: probe("paste"),
  };
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="Actions">
        <DropdownMenuItem {...probes.copy}>Copy</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger {...probes.more}>More</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubPositioner>
              <DropdownMenuSubContent>
                <DropdownMenuItem {...probes.save}>Save as</DropdownMenuItem>
                <DropdownMenuItem {...probes.print}>Print</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSubPositioner>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuItem {...probes.paste}>Paste</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
