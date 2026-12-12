---
"@kimak/spec": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Table, Breadcrumb, Pagination, and Native Select, four look-only components, in React, Vue, and Svelte.

- `@kimak/spec`: `tableSpec`, `breadcrumbSpec`, `paginationSpec`, and `nativeSelectSpec` with their anatomies and one attrs helper per part (`tableRowAttrs({ selected })` writes `data-selected`; `paginationLinkAttrs({ active, disabled })` writes `data-active` / `data-disabled`). `paginationLinkAriaAttrs()` computes `aria-current="page"` for the current page and `role="link"` + `aria-disabled="true"` for a disabled link. `getPaginationRange({ page, pageCount, siblingCount, boundaryCount })` returns the page numbers and `"start-ellipsis"` / `"end-ellipsis"` to show, with a constant length once an ellipsis is needed. `nativeSelectSizes` (`sm`, `md`, `lg`) reuse the Input sizes.
- `@kimak/tailwind`: `table`, `breadcrumb`, `pagination`, and `native-select` recipes in the shadcn/ui look. The breadcrumb separator, the ellipses, the pagination chevrons, and the select chevron are drawn in CSS while the part is empty, and inline chevrons mirror in right-to-left text. Pagination links take the Button ghost / outline look. Native Select shares the Input chrome and states, sets `color-scheme: dark` in dark mode, and drops the chevron for `multiple`. The recipe file `breadcrumb.recipe.ts` exports `chevronGlyph()`, `chevronGlyphRtl()`, and `dotsGlyph()`.
- `@kimak/ui-*`: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow` (`selected`), `TableHead`, `TableCell`, `TableCaption` (`rootProps` reach the scroll container); `Breadcrumb` (named "Breadcrumb"), `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage` (`aria-current="page"`), `BreadcrumbSeparator`, `BreadcrumbEllipsis`; `Pagination` (named "Pagination"), `PaginationContent`, `PaginationItem`, `PaginationLink` (`active`, `disabled`), `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`; `NativeSelect` (`size`, `rootProps`), which is a Field's control like Input and supports `v-model` in Vue (including `multiple` and `.number`) and `bind:value` in Svelte. Every part takes React `render` or Vue / Svelte `as`; in Vue the links also accept a component such as `RouterLink`. The React components other than `NativeSelect` have no `"use client"` directive and render as Server Components.
