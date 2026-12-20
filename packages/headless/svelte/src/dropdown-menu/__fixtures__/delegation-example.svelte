<!-- Consumer handlers that report `currentTarget`: Svelte delegates `click`, `keydown`, and
     `pointermove` to the root, and the machine's handlers find their item and their content by
     `currentTarget`, so the element a handler was written on must be what it reads. -->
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
    DropdownMenuTrigger,
  } from "../index.js";

  let { onEvent }: { onEvent: (name: string, event: Event) => void } = $props();
  const report = (name: string) => (event: Event) => onEvent(name, event);
</script>

<DropdownMenuRoot defaultOpen>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent aria-label="Actions" onkeydown={report("content:keydown")}>
        <DropdownMenuItem
          closeOnSelect={false}
          onclick={report("copy:click")}
          onpointermove={report("copy:pointermove")}
        >
          Copy
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger onpointermove={report("more:pointermove")}>
            More
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubPositioner>
              <DropdownMenuSubContent aria-label="More" onkeydown={report("sub:keydown")}>
                <DropdownMenuItem
                  closeOnSelect={false}
                  onclick={report("save:click")}
                  onpointermove={report("save:pointermove")}
                >
                  Save as
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSubPositioner>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
