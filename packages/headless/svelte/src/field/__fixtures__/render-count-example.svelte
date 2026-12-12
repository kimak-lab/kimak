<script lang="ts">
  import { untrack } from "svelte";
  import { FieldControl, FieldRoot } from "../index.js";
  import RenderProbe from "./render-probe.svelte";

  let {
    onCommon,
    onExplicit,
  }: {
    onCommon: (controlId: string) => void;
    onExplicit: (controlId: string) => void;
  } = $props();

  // Read once, so the probes' props stay constant.
  const common = untrack(() => onCommon);
  const explicit = untrack(() => onExplicit);
</script>

<!-- The probes sit where a label would, before the control. No label, description, or error:
     their own mount reports would add renders of their own. -->
<FieldRoot>
  <RenderProbe onRender={common} />
  <FieldControl />
</FieldRoot>
<FieldRoot>
  <RenderProbe onRender={explicit} />
  <FieldControl id="name" />
</FieldRoot>
