<!--
  @component
  The current page, a `<span aria-current="page">`. Render it as a link to
  the page itself with `as="a"` and `href` when you want it to stay a link.
  Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAnchorAttributes, HTMLAttributes } from "svelte/elements";
  import { breadcrumbPageAttrs } from "./breadcrumb-attrs.js";

  /** Props of `BreadcrumbPage`: the host element's attributes and `as`. */
  export interface BreadcrumbPageProps
    extends HTMLAttributes<HTMLElement>, Pick<HTMLAnchorAttributes, "href"> {
    /**
     * Host tag.
     * @default "span"
     */
    as?: string;
  }

  let { children, as = "span", ...props }: BreadcrumbPageProps = $props();
  const look = breadcrumbPageAttrs();
  const semantics = { "aria-current": "page" } as const;
</script>

<svelte:element this={as} {...look} {...semantics} {...props}>
  {@render children?.()}
</svelte:element>
