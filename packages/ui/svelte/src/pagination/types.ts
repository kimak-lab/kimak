import type { HTMLAnchorAttributes } from "svelte/elements";

/** Props of `PaginationPrevious` and `PaginationNext`: the `<a>` attributes, `disabled`, and `as`. */
export interface PaginationDirectionProps extends HTMLAnchorAttributes {
  /**
   * Makes the link unavailable: it renders an `<a>` without `href`, with `role="link"` and
   * `aria-disabled="true"`, and ignores `as`, so it cannot navigate. Writes `data-disabled`.
   * @default false
   */
  disabled?: boolean;
  /**
   * Host tag.
   * @default "a"
   */
  as?: string;
}

/** Props of `PaginationLink`: the `<a>` attributes, `active`, `disabled`, and `as`. */
export interface PaginationLinkProps extends PaginationDirectionProps {
  /**
   * Marks the link as the current page: writes `aria-current="page"` and `data-active`.
   * @default false
   */
  active?: boolean;
}

/** Props of the internal link body shared by the three link parts. Not exported. */
export interface LinkBaseProps extends PaginationLinkProps {
  /** The part's anatomy and state attrs. */
  look: object;
  /** The text shown when there are no children. */
  fallback?: string;
}
