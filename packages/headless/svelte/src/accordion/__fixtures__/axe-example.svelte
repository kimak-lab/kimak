<!-- Closed and open, disabled, horizontal, and force-mounted accordions on one page. -->
<script lang="ts">
  import Example from "./example.svelte";
</script>

<Example />
<Example multiple defaultValue={["shipping", "returns"]} disabledItems={["support"]} />
<Example orientation="horizontal" disabled />
<Example forceMountContent />
