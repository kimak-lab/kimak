<!--
  @component
  A link to an ancestor page, an `<a>`. SvelteKit routes plain links, so
  pass `href`; attachments a router needs travel through. Look-only: no
  machine.
-->
<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { breadcrumbLinkAttrs } from "./breadcrumb-attrs.js";

  /** Props of `BreadcrumbLink`: the host element's attributes and `as`. */
  export interface BreadcrumbLinkProps extends HTMLAnchorAttributes {
    /**
     * Host tag.
     * @default "a"
     */
    as?: string;
  }

  let { children, as = "a", ...props }: BreadcrumbLinkProps = $props();
  const look = breadcrumbLinkAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
