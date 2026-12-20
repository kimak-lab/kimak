<script lang="ts">
  let { onRun, target }: { onRun: () => void; target: "none" | "trigger" | "link" | "outside" } =
    $props();

  // `focus()` fires `focusin` and `focusout` on the document synchronously, in this effect, and
  // `trackHoverCard` handles them there. The effect reads `target` and nothing else.
  $effect(() => {
    onRun();
    if (target === "trigger") {
      document.querySelector<HTMLElement>('[data-slot="trigger"]')?.focus();
    } else if (target === "link") {
      document.querySelector<HTMLElement>('[data-slot="content"] a')?.focus();
    } else if (target === "outside") {
      document.querySelector<HTMLElement>("button")?.focus();
    }
  });
</script>
