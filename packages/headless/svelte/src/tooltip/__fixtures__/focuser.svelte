<script lang="ts">
  let { onRun }: { onRun: () => void } = $props();

  // A handler can run inside another component's effect (a dialog that moves focus onto the
  // trigger). `focus()` fires the tooltip's `onfocus` handler synchronously, in this effect.
  $effect(() => {
    onRun();
    document.querySelector<HTMLElement>('[data-slot="trigger"]')?.focus();
  });
</script>
