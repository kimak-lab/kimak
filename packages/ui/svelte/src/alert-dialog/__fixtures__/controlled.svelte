<script lang="ts">
  import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "../index.js";

  let open = $state(false);
</script>

<span data-testid="state">{open ? "open" : "closed"}</span>
<button type="button" onclick={() => (open = true)}>Open from outside</button>
<AlertDialog bind:open>
  <AlertDialogTrigger>Delete account</AlertDialogTrigger>
  <AlertDialogContent aria-label="Controlled" data-testid="content" />
</AlertDialog>
