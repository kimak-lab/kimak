<script lang="ts">
  import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from "../index.js";

  let props: Omit<TabsProps, "children"> = $props();
</script>

<Tabs defaultValue="account" {...props}>
  <TabsList aria-label="Settings">
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account panel</TabsContent>
  <TabsContent value="password">Password panel</TabsContent>
</Tabs>
