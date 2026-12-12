<!--
  @component
  A two-state button with the default look: `ToggleRoot` with `variant` and
  `size` written as `data-variant` and `data-size`. Its children are the
  accessible name; give an icon-only toggle an `aria-label`. For an action
  that runs once per press, use a `Button`. Supports `bind:pressed` next to
  `onPressedChange`.

  `Toggle.Root` is the headless part, for a toggle without the look props.

  ```svelte
  <Toggle aria-label="Bold" variant="outline" bind:pressed={bold}>
    <BoldIcon />
  </Toggle>
  ```
-->
<script lang="ts">
  import { ToggleRoot, type ToggleRootProps } from "@kimak/headless-svelte/toggle";
  import { toggleAttrs, type ToggleSize, type ToggleVariant } from "./toggle-attrs.js";

  /** Props of `Toggle`: every `ToggleRoot` prop plus the look props. */
  export interface ToggleProps extends ToggleRootProps {
    /**
     * The look, written as `data-variant`: `default` is transparent until
     * pressed, `outline` adds a border. A `data-variant` attribute passed
     * directly wins.
     * @default "default"
     */
    variant?: ToggleVariant;
    /**
     * The size, written as `data-size`; the heights match the Button sizes.
     * A `data-size` attribute passed directly wins.
     * @default "md"
     */
    size?: ToggleSize;
  }

  let { pressed = $bindable(), children, variant, size, ...props }: ToggleProps = $props();
  const look = $derived(toggleAttrs({ variant, size }));
</script>

<ToggleRoot bind:pressed {...look} {...props}>
  {@render children?.()}
</ToggleRoot>
