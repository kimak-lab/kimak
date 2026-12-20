<!-- A value with spaces and a slash, which ids must not carry over as white space. -->
<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";
</script>

<TabsRoot defaultValue="my account / 1">
  <TabsList aria-label="Settings">
    <TabsTrigger value="my account / 1">My account</TabsTrigger>
  </TabsList>
  <TabsContent value="my account / 1">Panel</TabsContent>
</TabsRoot>
