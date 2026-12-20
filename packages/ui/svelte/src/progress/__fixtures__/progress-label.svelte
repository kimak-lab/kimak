<script lang="ts">
  import Progress from "../progress.svelte";
</script>

<div>
  <span id="label">Syncing</span>
  <Progress value={10} aria-labelledby="label" />
</div>
