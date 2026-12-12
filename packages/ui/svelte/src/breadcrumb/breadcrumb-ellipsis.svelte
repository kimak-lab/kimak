<!--
  @component
  A glyph for collapsed breadcrumb items, a `<span>` hidden from assistive
  technology. Left empty, it shows the recipe's three dots. To reveal the
  items, put it in a button with an `aria-label` that opens a menu of them.
  Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { breadcrumbEllipsisAttrs } from "./breadcrumb-attrs.js";

  /** Props of `BreadcrumbEllipsis`: the host element's attributes and `as`. */
  export interface BreadcrumbEllipsisProps extends HTMLAttributes<HTMLElement> {
    /**
     * Host tag.
     * @default "span"
     */
    as?: string;
  }

  let { children, as = "span", ...props }: BreadcrumbEllipsisProps = $props();
  const look = breadcrumbEllipsisAttrs();
  const semantics = { "aria-hidden": "true" } as const;
</script>

<!-- Two branches, so an empty part holds no render anchor and the recipe's `:empty` glyph shows. -->

{#if children}
  <svelte:element this={as} {...look} {...semantics} {...props}>
    {@render children()}
  </svelte:element>
{:else}
  <svelte:element this={as} {...look} {...semantics} {...props}></svelte:element>
{/if}
