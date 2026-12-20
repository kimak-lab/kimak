<script lang="ts">
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "../index.js";

  let {
    rootRef,
    triggerRef,
  }: {
    rootRef: (node: HTMLElement | null) => void;
    triggerRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<Tabs defaultValue="account" ref={rootRef} class="tabs" data-testid="root">
  <TabsList aria-label="Settings" class="list">
    <TabsTrigger value="account" ref={triggerRef} class="trigger">Account</TabsTrigger>
  </TabsList>
  <TabsContent value="account" class="content">Panel</TabsContent>
</Tabs>
