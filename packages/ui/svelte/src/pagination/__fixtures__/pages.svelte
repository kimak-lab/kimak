<script lang="ts">
  import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    getPaginationRange,
  } from "../index.js";

  let { page = 5, pageCount = 10 }: { page?: number; pageCount?: number } = $props();
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="?page={page - 1}" disabled={page === 1} />
    </PaginationItem>
    {#each getPaginationRange({ page, pageCount }) as item (item)}
      <PaginationItem>
        {#if typeof item === "number"}
          <PaginationLink href="?page={item}" active={item === page}>{item}</PaginationLink>
        {:else}
          <PaginationEllipsis data-testid={item} />
        {/if}
      </PaginationItem>
    {/each}
    <PaginationItem>
      <PaginationNext href="?page={page + 1}" disabled={page === pageCount} />
    </PaginationItem>
  </PaginationContent>
</Pagination>
