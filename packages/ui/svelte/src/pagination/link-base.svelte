<!--
  @component
  Internal: the shared body of `PaginationLink`, `PaginationPrevious`, and
  `PaginationNext`. A disabled link renders a plain `<a>` without `href`, so
  it cannot navigate whatever `as` is. Not exported.
-->
<script lang="ts">
  import { paginationLinkAriaAttrs } from "./pagination-attrs.js";
  import type { LinkBaseProps } from "./types.js";

  let { look, active, disabled, as = "a", fallback, children, ...props }: LinkBaseProps = $props();

  const aria = $derived(paginationLinkAriaAttrs({ active, disabled }));
  const host = $derived.by(() => {
    if (!disabled) return props;
    const { href: _href, ...rest } = props;
    return rest;
  });
</script>

{#snippet content()}
  {#if children}{@render children()}{:else}{fallback}{/if}
{/snippet}

{#if disabled}
  <a {...look} {...aria} {...host}>{@render content()}</a>
{:else}
  <svelte:element this={as} {...look} {...aria} {...host}>{@render content()}</svelte:element>
{/if}
