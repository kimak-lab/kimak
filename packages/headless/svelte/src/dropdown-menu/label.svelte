<!--
  @component
  The visible name of a group. Inside a `DropdownMenuGroup` it takes the id the group references,
  so an `id` prop is ignored there; alone it takes its own `id` or a generated one. It is not an
  item: it cannot be highlighted or focused.
-->
<script lang="ts">
  import { connectDropdownMenu } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useDropdownMenuContext, useDropdownMenuGroupLabelId } from "./context.js";
  import type { DropdownMenuLabelProps } from "./types.js";

  let { children, id, as = "div", ...rest }: DropdownMenuLabelProps = $props();
  const { service, getVariant } = useDropdownMenuContext();
  const groupLabelId = useDropdownMenuGroupLabelId();

  const propsId = $props.id();
  const merged = $derived(
    mergeProps(
      connectDropdownMenu(service, normalizeProps, getVariant()).getLabelProps({
        id: groupLabelId ?? id ?? `kimak-${propsId}`,
      }),
      rest,
    ),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
