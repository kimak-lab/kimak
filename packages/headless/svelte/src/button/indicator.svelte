<!--
  @component
  A slot for a loading indicator inside `ButtonRoot`. Hidden from assistive
  technology; carries `data-loading` while the button is loading, so the look
  can show a spinner.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useButtonContext } from "./context.js";
  import type { ButtonIndicatorProps } from "./types.js";

  let { children, ...rest }: ButtonIndicatorProps = $props();
  const { getApi } = useButtonContext();
  const merged = $derived(mergeProps(getApi().getIndicatorProps(), rest));
</script>

<span {...merged}>{@render children?.()}</span>
