<script lang="ts">
  import { TabsList, TabsRoot, TabsTrigger } from "../index.js";
  import Summary from "./summary.svelte";
</script>

<TabsRoot>
  <TabsList aria-label="Settings">
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="team">Team</TabsTrigger>
  </TabsList>
  <Summary />
</TabsRoot>
