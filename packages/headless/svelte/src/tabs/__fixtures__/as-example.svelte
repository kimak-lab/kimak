<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";
</script>

<TabsRoot defaultValue="account" as="section">
  <TabsList aria-label="Settings" as="nav">
    <TabsTrigger value="account" as="span" data-custom="">Account</TabsTrigger>
    <TabsTrigger value="team">Team</TabsTrigger>
  </TabsList>
  <TabsContent value="account" as="article">Account panel</TabsContent>
</TabsRoot>
