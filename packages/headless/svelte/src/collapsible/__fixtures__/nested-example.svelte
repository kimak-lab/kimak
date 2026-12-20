<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";
</script>

<CollapsibleRoot>
  <CollapsibleTrigger>Outer</CollapsibleTrigger>
  <CollapsibleContent>
    <CollapsibleRoot>
      <CollapsibleTrigger>Inner</CollapsibleTrigger>
      <CollapsibleContent>Inner panel</CollapsibleContent>
    </CollapsibleRoot>
  </CollapsibleContent>
</CollapsibleRoot>
