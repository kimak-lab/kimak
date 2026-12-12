<script lang="ts">
  import { PopoverContent, PopoverTrigger, Popover } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
<Popover bind:open>
  <PopoverTrigger>Open</PopoverTrigger>
  <PopoverContent portalled={false} data-testid="content">
    <button type="button">Inside</button>
  </PopoverContent>
</Popover>
