<script lang="ts">
  import { TabsList, TabsRoot, TabsTrigger } from "../index.js";
</script>

<TabsRoot defaultValue="a">
  <TabsList aria-label="First"><TabsTrigger value="a">a</TabsTrigger></TabsList>
</TabsRoot>
<TabsRoot defaultValue="b">
  <TabsList aria-label="Second"><TabsTrigger value="b">b</TabsTrigger></TabsList>
</TabsRoot>
