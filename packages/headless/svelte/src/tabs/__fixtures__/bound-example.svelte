<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let value = $state("account");
</script>

<TabsRoot bind:value>
  <TabsList aria-label="Settings">
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
    <TabsTrigger value="team">Team</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account panel</TabsContent>
  <TabsContent value="password">Password panel</TabsContent>
  <TabsContent value="team">Team panel</TabsContent>
</TabsRoot>
<output>{value}</output>
<button type="button" onclick={() => (value = "team")}>Team from outside</button>
<button type="button" onclick={() => (value = "")}>Clear from outside</button>
