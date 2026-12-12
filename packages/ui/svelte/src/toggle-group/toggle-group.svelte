<!--
  @component
  A set of toggle buttons that holds on/off state, joined into one control:
  `ToggleGroupRoot` with `variant` and `size` written as `data-variant` and
  `data-size` and passed down to every `ToggleGroupItem`. Name it with
  `aria-label`. For a row of action buttons, use a `ButtonGroup`. Supports
  `bind:value` next to `onValueChange`.

  `ToggleGroup.Root` is the headless root, without the look;
  `ToggleGroup.Item` is `ToggleGroupItem`.

  ```svelte
  <ToggleGroup aria-label="Text alignment" variant="outline" bind:value={alignment}>
    <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon /></ToggleGroupItem>
    <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon /></ToggleGroupItem>
  </ToggleGroup>
  ```
-->
<script lang="ts">
  import { ToggleGroupRoot, type ToggleGroupRootProps } from "@kimak/headless-svelte/toggle-group";
  import type { ToggleSize, ToggleVariant } from "@kimak/spec";
  import { provideToggleGroupLook } from "./look-context.js";
  import { toggleGroupAttrs } from "./toggle-group-attrs.js";

  /** Props of `ToggleGroup`: every `ToggleGroupRoot` prop plus the look props of every item. */
  export interface ToggleGroupProps extends ToggleGroupRootProps {
    /**
     * The look of every item, written as `data-variant` on the group and on
     * the items. An item's own `variant` wins.
     * @default "default"
     */
    variant?: ToggleVariant;
    /**
     * The size of every item, written as `data-size` on the group and on the
     * items. An item's own `size` wins.
     * @default "md"
     */
    size?: ToggleSize;
  }

  let { value = $bindable(), children, variant, size, ...props }: ToggleGroupProps = $props();
  const look = $derived(toggleGroupAttrs({ variant, size }));

  // Getters, so only the items that read a field update when it changes.
  provideToggleGroupLook({
    get variant() {
      return variant;
    },
    get size() {
      return size;
    },
  });
</script>

<ToggleGroupRoot bind:value {...look} {...props}>
  {@render children?.()}
</ToggleGroupRoot>
