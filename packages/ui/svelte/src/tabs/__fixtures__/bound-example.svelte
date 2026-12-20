<!-- `bind:value` on a variable that starts undefined, through the sugar root. -->
<script lang="ts">
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "../index.js";

  let value = $state<string | undefined>(undefined);
</script>

<Tabs bind:value>
  <TabsList aria-label="Settings">
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account panel</TabsContent>
  <TabsContent value="password">Password panel</TabsContent>
</Tabs>
<output>{value === undefined ? "undefined" : value}</output>
<button type="button" onclick={() => (value = "password")}>Password from outside</button>
