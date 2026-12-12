<!--
  @component
  One step in the breadcrumb trail, an `<li>`. It holds a link, the page,
  or an ellipsis. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLLiAttributes } from "svelte/elements";
  import { breadcrumbItemAttrs } from "./breadcrumb-attrs.js";

  /** Props of `BreadcrumbItem`: the host element's attributes and `as`. */
  export interface BreadcrumbItemProps extends HTMLLiAttributes {
    /**
     * Host tag.
     * @default "li"
     */
    as?: string;
  }

  let { children, as = "li", ...props }: BreadcrumbItemProps = $props();
  const look = breadcrumbItemAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
