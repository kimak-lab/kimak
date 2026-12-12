<!--
  @component
  A glyph for skipped pages, a `<span>` hidden from assistive technology.
  Left empty, it shows the recipe's three dots. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { paginationEllipsisAttrs } from "./pagination-attrs.js";

  /** Props of `PaginationEllipsis`: the host element's attributes and `as`. */
  export interface PaginationEllipsisProps extends HTMLAttributes<HTMLElement> {
    /**
     * Host tag.
     * @default "span"
     */
    as?: string;
  }

  let { children, as = "span", ...props }: PaginationEllipsisProps = $props();
  const look = paginationEllipsisAttrs();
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
