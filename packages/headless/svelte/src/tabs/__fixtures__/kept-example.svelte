<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. -->
<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let { onValueChange }: { onValueChange: (value: string) => void } = $props();
  const kept = "account";
</script>

<TabsRoot bind:value={() => kept, onValueChange}>
  <TabsList aria-label="Settings">
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="team">Team</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account panel</TabsContent>
  <TabsContent value="team">Team panel</TabsContent>
</TabsRoot>
