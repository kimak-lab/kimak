<script lang="ts">
  import { Dialog, DialogContent, DialogTrigger } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
<Dialog bind:open>
  <DialogTrigger>Edit profile</DialogTrigger>
  <DialogContent aria-label="Controlled" data-testid="content" />
</Dialog>
