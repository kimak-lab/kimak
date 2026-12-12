<!--
  @component
  The divider between two breadcrumb items, an `<li>` hidden from assistive
  technology. Left empty, it shows the recipe's chevron; pass an icon or text
  to replace it. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLLiAttributes } from "svelte/elements";
  import { breadcrumbSeparatorAttrs } from "./breadcrumb-attrs.js";

  /** Props of `BreadcrumbSeparator`: the host element's attributes and `as`. */
  export interface BreadcrumbSeparatorProps extends HTMLLiAttributes {
    /**
     * Host tag.
     * @default "li"
     */
    as?: string;
  }

  let { children, as = "li", ...props }: BreadcrumbSeparatorProps = $props();
  const look = breadcrumbSeparatorAttrs();
  const semantics = { role: "presentation", "aria-hidden": "true" } as const;
</script>

<!-- Two branches, so an empty part holds no render anchor and the recipe's `:empty` glyph shows. -->

{#if children}
  <svelte:element this={as} {...look} {...semantics} {...props}>
    {@render children()}
  </svelte:element>
{:else}
  <svelte:element this={as} {...look} {...semantics} {...props}></svelte:element>
{/if}
