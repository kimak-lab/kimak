<script lang="ts">
  import { Kbd, KbdGroup } from "@kimak/ui-svelte";
</script>

<KbdGroup>
  <Kbd>
    <span aria-hidden="true">⌘</span>
    <span class="sr-only">Command</span>
  </Kbd>
  <Kbd>
    <span aria-hidden="true">⇧</span>
    <span class="sr-only">Shift</span>
  </Kbd>
  <Kbd>P</Kbd>
</KbdGroup>
