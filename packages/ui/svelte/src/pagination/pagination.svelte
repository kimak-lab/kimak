<!--
  @component
  The pagination landmark, a `<nav>` named "Pagination". Pass `aria-label`
  to name it in another language. Compute the pages to show with
  `getPaginationRange()`. Look-only: no machine.

  ```svelte
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="?page=1" />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="?page=2" active>2</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="?page=3" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
  ```
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { paginationAttrs } from "./pagination-attrs.js";

  /** Props of `Pagination`: the host element's attributes and `as`. */
  export interface PaginationProps extends HTMLAttributes<HTMLElement> {
    /**
     * Host tag.
     * @default "nav"
     */
    as?: string;
  }

  let { children, as = "nav", ...props }: PaginationProps = $props();
  const look = paginationAttrs();
  const semantics = { "aria-label": "Pagination" } as const;
</script>

<svelte:element this={as} {...look} {...semantics} {...props}>
  {@render children?.()}
</svelte:element>
