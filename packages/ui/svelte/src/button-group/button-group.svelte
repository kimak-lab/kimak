<!--
  @component
  Groups related buttons into one visual unit (`role="group"`). Label it with
  `aria-label` or `aria-labelledby`. Groups can nest. Look-only: no machine.

  ```svelte
  <ButtonGroup aria-label="Archive">
    <Button variant="outline">Archive</Button>
    <Button variant="outline">Report</Button>
  </ButtonGroup>
  ```
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { buttonGroupAttrs, type ButtonGroupOrientation } from "./button-group-attrs.js";

  let {
    children,
    orientation,
    ...props
  }: HTMLAttributes<HTMLDivElement> & {
    /**
     * Direction the buttons are laid out in, written as `data-orientation`.
     * @default "horizontal"
     */
    orientation?: ButtonGroupOrientation;
  } = $props();

  const look = $derived(buttonGroupAttrs({ orientation }));
</script>

<div {...look} role="group" {...props}>{@render children?.()}</div>
