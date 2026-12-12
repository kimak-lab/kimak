<!--
  @component
  A text segment inside a `ButtonGroup`, such as a prefix next to an input.
  With `as="label"` and `for`, it labels an input in the group.

  ```svelte
  <ButtonGroup>
    <ButtonGroupText as="label" for="site">https://</ButtonGroupText>
    <input id="site" />
  </ButtonGroup>
  ```
-->
<script lang="ts">
  import type { HTMLAttributes, HTMLLabelAttributes } from "svelte/elements";
  import { buttonGroupTextAttrs } from "./button-group-attrs.js";

  let {
    children,
    as = "div",
    ...props
  }: HTMLAttributes<HTMLElement> &
    Pick<HTMLLabelAttributes, "for"> & {
      /**
       * Host tag. Use `"label"` with `for` to label an input.
       * @default "div"
       */
      as?: string;
    } = $props();

  const look = buttonGroupTextAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
