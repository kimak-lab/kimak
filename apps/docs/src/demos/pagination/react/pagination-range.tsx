"use client";

import { useState, type MouseEvent } from "react";
import {
  getPaginationRange,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@kimak/ui-react";

const pageCount = 20;

export default function PaginationRange() {
  const [page, setPage] = useState(1);

  // Real URLs keep the links working without JavaScript; the handler pages in place.
  const goTo = (target: number) => (event: MouseEvent) => {
    event.preventDefault();
    setPage(target);
  };

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`?page=${page - 1}`}
            disabled={page === 1}
            onClick={goTo(page - 1)}
          />
        </PaginationItem>
        {getPaginationRange({ page, pageCount }).map((item) => (
          <PaginationItem key={item}>
            {typeof item === "number" ? (
              <PaginationLink href={`?page=${item}`} active={item === page} onClick={goTo(item)}>
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`?page=${page + 1}`}
            disabled={page === pageCount}
            onClick={goTo(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
