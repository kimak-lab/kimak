<script lang="ts">
  import { Alert, AlertTitle, Button } from "@kimak/ui-svelte";

  let savedAt = $state<string>();
  const message = $derived(savedAt ? `Draft saved at ${savedAt}.` : "Your draft is not saved yet.");
  const save = () => {
    savedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
</script>

<Button variant="outline" onclick={save}>Save draft</Button>
<Alert role="status">
  <AlertTitle>{message}</AlertTitle>
</Alert>
