<!-- A force-mounted panel whose trigger the test removes. -->
<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let showAccount = $state(true);
</script>

<button type="button" onclick={() => (showAccount = false)}>Remove</button>
<TabsRoot defaultValue="password">
  <TabsList aria-label="Settings">
    {#if showAccount}
      <TabsTrigger value="account">Account</TabsTrigger>
    {/if}
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account" forceMount>Account panel</TabsContent>
  <TabsContent value="password">Password panel</TabsContent>
</TabsRoot>
