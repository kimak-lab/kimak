<!--
  @component
  A horizontal or vertical line between content. Decorative by default; pass
  `decorative={false}` when screen readers should announce it as a
  separator. It renders no content. Look-only: no machine.

  ```svelte
  <Separator />
  <Separator orientation="vertical" decorative={false} />
  ```
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import {
    separatorAriaAttrs,
    separatorAttrs,
    type SeparatorOrientation,
  } from "./separator-attrs.js";

  /**
   * Props of `Separator`: the host element's attributes without `children` (a
   * separator is a line, it has no content), `orientation`, `decorative`, and
   * `as`.
   */
  export interface SeparatorProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /**
     * The axis of the line, written as `data-orientation`. Also sets
     * `aria-orientation` when the separator is not decorative.
     * @default "horizontal"
     */
    orientation?: SeparatorOrientation;
    /**
     * Hides the line from assistive technology (`role="none"`). Pass `false`
     * when it divides content into sections, to render `role="separator"`.
     * @default true
     */
    decorative?: boolean;
    /**
     * Host tag, such as `as="hr"` or `as="li"`.
     * @default "div"
     */
    as?: string;
  }

  let { orientation, decorative, as = "div", ...props }: SeparatorProps = $props();
  const look = $derived(separatorAttrs({ orientation }));
  const aria = $derived(separatorAriaAttrs({ orientation, decorative }));
</script>

<svelte:element this={as} {...look} {...aria} {...props}></svelte:element>
