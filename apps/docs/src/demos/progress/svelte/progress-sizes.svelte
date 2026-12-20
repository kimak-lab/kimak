<script lang="ts">
  import { Progress } from "@kimak/ui-svelte";
</script>

<div class="grid w-60 gap-4">
  <Progress value={60} size="sm" aria-label="Small bar" />
  <Progress value={60} size="md" aria-label="Medium bar" />
</div>
