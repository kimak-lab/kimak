<script lang="ts">
  import { ToastClose, ToastRoot, ToastTitle, Toaster } from "../index.js";
</script>

<Toaster>
  {#snippet children(item)}
    <ToastRoot data-custom={item.id}>
      <ToastTitle>{item.meta?.emoji} {item.title}</ToastTitle>
      <ToastClose>×</ToastClose>
    </ToastRoot>
  {/snippet}
</Toaster>
