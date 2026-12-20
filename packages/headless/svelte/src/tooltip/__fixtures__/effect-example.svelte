<script lang="ts">
  import Example from "./example.svelte";
  import Focuser from "./focuser.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<Example />
<Focuser {onRun} />
