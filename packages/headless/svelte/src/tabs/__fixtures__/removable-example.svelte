<!-- Triggers that remove themselves on Delete, to drop the focused trigger from the DOM. -->
<script lang="ts">
  import { TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let values = $state(["account", "password"]);
</script>

<TabsRoot defaultValue="account" activationMode="manual">
  <TabsList aria-label="Settings">
    {#each values as value (value)}
      <TabsTrigger
        {value}
        onkeydown={(event) => {
          if (event.key === "Delete") values = values.filter((entry) => entry !== value);
        }}
      >
        {value}
      </TabsTrigger>
    {/each}
  </TabsList>
</TabsRoot>
