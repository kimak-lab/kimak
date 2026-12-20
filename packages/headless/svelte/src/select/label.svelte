<!--
  @component
  The visible name of a group. Inside a `SelectGroup` it takes the id the group references, so an
  `id` prop is ignored there; alone it takes its own `id` or a generated one. It is not an
  option: it cannot be highlighted or chosen.
-->
<script lang="ts">
  import { connectSelect } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelectContext, useSelectGroupLabelId } from "./context.js";
  import type { SelectLabelProps } from "./types.js";

  let { children, id, as = "div", ...rest }: SelectLabelProps = $props();
  const { service } = useSelectContext();
  const groupLabelId = useSelectGroupLabelId();

  const propsId = $props.id();
  const merged = $derived(
    mergeProps(
      connectSelect(service, normalizeProps).getLabelProps({
        id: groupLabelId ?? id ?? `kimak-${propsId}`,
      }),
      rest,
    ),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
