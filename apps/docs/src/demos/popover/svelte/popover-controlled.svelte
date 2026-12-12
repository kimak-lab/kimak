<script lang="ts">
  import { buttonAttrs, Popover, PopoverContent, PopoverTrigger } from "@kimak/ui-svelte";

  let open = $state(false);
</script>

<Popover bind:open>
  <PopoverTrigger {...buttonAttrs({ variant: "outline" })}>
    {open ? "Close" : "Open"}
  </PopoverTrigger>
  <PopoverContent>
    <button type="button" {...buttonAttrs({ size: "sm" })} onclick={() => (open = false)}>
      Close from content
    </button>
  </PopoverContent>
</Popover>
