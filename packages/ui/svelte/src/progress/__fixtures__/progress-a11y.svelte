<script lang="ts">
  import Progress from "../progress.svelte";
</script>

<div>
  <Progress value={42} aria-label="Upload" />
  <Progress aria-label="Loading" />
  <Progress value={100} max={100} size="sm" aria-label="Done" />
  <span id="label">Syncing</span>
  <Progress value={3} max={10} aria-labelledby="label" aria-valuetext="3 of 10 files" />
</div>
