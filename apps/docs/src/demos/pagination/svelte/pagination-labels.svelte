<script lang="ts">
  import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@kimak/ui-svelte";
</script>

<Pagination lang="es" aria-label="Paginación">
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious disabled>Anterior</PaginationPrevious>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" active>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#">Siguiente</PaginationNext>
    </PaginationItem>
  </PaginationContent>
</Pagination>
