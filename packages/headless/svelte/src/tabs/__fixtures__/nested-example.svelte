<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";
</script>

<TabsRoot defaultValue="a">
  <TabsList aria-label="Outer">
    <TabsTrigger value="a">a</TabsTrigger>
    <TabsTrigger value="b">b</TabsTrigger>
  </TabsList>
  <TabsContent value="a">
    <TabsRoot defaultValue="x">
      <TabsList aria-label="Inner">
        <TabsTrigger value="x">x</TabsTrigger>
        <TabsTrigger value="y">y</TabsTrigger>
      </TabsList>
      <TabsContent value="x">x panel</TabsContent>
      <TabsContent value="y">y panel</TabsContent>
    </TabsRoot>
  </TabsContent>
</TabsRoot>
