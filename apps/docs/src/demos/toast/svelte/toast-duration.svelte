<script lang="ts" module>
  import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-svelte";

  const toaster = createToaster();
  const toast = createToastFunction(toaster);
</script>

<Button variant="outline" onclick={() => toast({ title: "Gone in 2 seconds", duration: 2000 })}>
  Short
</Button>
<Button variant="outline" onclick={() => toast({ title: "Stays for 10 seconds", duration: 10000 })}>
  Long
</Button>
<Button
  variant="outline"
  onclick={() => toast({ title: "Stays until you close it", duration: Infinity })}
>
  Until dismissed
</Button>
<Toaster {toaster} />
