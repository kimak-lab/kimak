<script lang="ts">
  import type { PartRef } from "../../types.js";
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let {
    rootRef,
    listRef,
    triggerRef,
    contentRef,
    onclick,
  }: {
    rootRef: PartRef<HTMLDivElement>;
    listRef: PartRef<HTMLDivElement>;
    triggerRef: PartRef<HTMLButtonElement>;
    contentRef: PartRef<HTMLDivElement>;
    onclick: () => void;
  } = $props();
</script>

<TabsRoot defaultValue="account" ref={rootRef} class="tabs">
  <TabsList aria-label="Settings" ref={listRef} class="list">
    <TabsTrigger value="account" ref={triggerRef} class="trigger" {onclick}>Account</TabsTrigger>
    <TabsTrigger value="team">Team</TabsTrigger>
  </TabsList>
  <TabsContent value="account" ref={contentRef} class="content">Panel</TabsContent>
</TabsRoot>
