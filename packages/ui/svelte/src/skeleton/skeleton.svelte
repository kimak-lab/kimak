<!--
  @component
  A placeholder in the shape of content that is still loading. Give it a size
  with `width` and `height`. It is hidden from assistive technology: mark the
  loading region with `aria-busy` and tell screen reader users it is loading
  with text. Look-only: no machine.

  ```svelte
  <div aria-busy="true">
    <span class="sr-only">Loading profile…</span>
    <Skeleton class="h-4 w-48" />
  </div>
  ```
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { skeletonAttrs } from "./skeleton-attrs.js";

  /** Props of `Skeleton`: the host element's attributes and `as`. */
  export interface SkeletonProps extends HTMLAttributes<HTMLElement> {
    /**
     * Host tag, such as `as="span"` inside a line of text.
     * @default "div"
     */
    as?: string;
  }

  let { children, as = "div", ...props }: SkeletonProps = $props();
  const look = skeletonAttrs();
</script>

<svelte:element this={as} {...look} aria-hidden="true" {...props}>
  {@render children?.()}
</svelte:element>
