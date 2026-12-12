<script lang="ts">
  import {
    getPaginationRange,
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@kimak/ui-svelte";

  const pageCount = 20;
  let page = $state(1);

  // Real URLs keep the links working without JavaScript; the handler pages in place.
  function goTo(target: number) {
    return (event: MouseEvent) => {
      event.preventDefault();
      page = target;
    };
  }
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="?page={page - 1}" disabled={page === 1} onclick={goTo(page - 1)} />
    </PaginationItem>
    {#each getPaginationRange({ page, pageCount }) as item (item)}
      <PaginationItem>
        {#if typeof item === "number"}
          <PaginationLink href="?page={item}" active={item === page} onclick={goTo(item)}>
            {item}
          </PaginationLink>
        {:else}
          <PaginationEllipsis />
        {/if}
      </PaginationItem>
    {/each}
    <PaginationItem>
      <PaginationNext
        href="?page={page + 1}"
        disabled={page === pageCount}
        onclick={goTo(page + 1)}
      />
    </PaginationItem>
  </PaginationContent>
</Pagination>
