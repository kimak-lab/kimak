<script lang="ts">
  import { Sheet, SheetContent, SheetTrigger } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
<Sheet bind:open>
  <SheetTrigger>Open filters</SheetTrigger>
  <SheetContent aria-label="Controlled" data-testid="content" />
</Sheet>
