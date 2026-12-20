<script lang="ts" module>
  import {
    Button,
    createToaster,
    createToastFunction,
    ToastClose,
    ToastDescription,
    ToastRoot,
    ToastTitle,
    Toaster,
  } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);

  function show() {
    toast({
      title: "Ada Lovelace",
      description: "Sent you a message",
      meta: { initials: "AL" },
    });
  }
</script>

<Button variant="outline" onclick={show}>New message</Button>
<Toaster {toaster}>
  {#snippet children(item)}
    <ToastRoot>
      <div class="flex items-center gap-3">
        <span
          aria-hidden="true"
          class="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium"
        >
          {item.meta?.initials}
        </span>
        <div>
          <ToastTitle />
          <ToastDescription />
        </div>
      </div>
      <ToastClose />
    </ToastRoot>
  {/snippet}
</Toaster>
