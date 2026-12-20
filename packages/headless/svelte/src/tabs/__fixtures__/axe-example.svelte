<!-- Three groups of tabs on one page: both modes, a disabled tab, and force-mounted panels. -->
<script lang="ts">
  import Example from "./example.svelte";
</script>

<Example />
<Example activationMode="manual" orientation="vertical" disabledTabs={["team"]} />
<Example forceMountPanels />
