<!-- `bind:value` on a variable that starts undefined, so the tabs start from their own default. -->
<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let value = $state<string | undefined>(undefined);
</script>

<TabsRoot bind:value>
  <TabsList aria-label="Settings">
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="team">Team</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account panel</TabsContent>
  <TabsContent value="team">Team panel</TabsContent>
</TabsRoot>
<output>{value === undefined ? "undefined" : value || "none"}</output>
