<!--
  @component
  A button with the Kimak look. Renders `ButtonRoot` with a `ButtonIndicator`
  after the children, and writes `variant` and `size` as `data-variant` and
  `data-size` for the Tailwind plugin. Accepts every `ButtonRoot` prop and
  the host element's attributes. `Button.Root` and `Button.Indicator` are the
  headless parts, for custom trees.

  ```svelte
  <Button variant="outline" size="sm" onPress={save}>Save</Button>
  ```
-->
<script lang="ts">
  import { ButtonIndicator, ButtonRoot, type ButtonRootProps } from "@kimak/headless-svelte";
  import { buttonAttrs, type ButtonSize, type ButtonVariant } from "./button-attrs.js";

  /** Props of `Button`: every `ButtonRoot` prop plus the look props. */
  export interface ButtonProps extends ButtonRootProps {
    /**
     * Visual style, written as `data-variant`.
     * @default "default"
     */
    variant?: ButtonVariant;
    /**
     * Visual size, written as `data-size`.
     * @default "md"
     */
    size?: ButtonSize;
  }

  let { children, variant, size, ...props }: ButtonProps = $props();
  const look = $derived(buttonAttrs({ variant, size }));
</script>

<ButtonRoot {...look} {...props}>
  {@render children?.()}
  <ButtonIndicator />
</ButtonRoot>
