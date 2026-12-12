<!--
  @component
  A native `<table>` inside a `<div>` that scrolls it horizontally when it is
  too wide. Other attributes, such as `class` or `aria-label`, go to the
  `<table>`; `rootProps` reach the container. Look-only: no machine.

  ```svelte
  <Table>
    <TableCaption>Recent invoices.</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>INV001</TableCell>
      </TableRow>
    </TableBody>
  </Table>
  ```
-->
<script lang="ts">
  import type { HTMLAttributes, HTMLTableAttributes } from "svelte/elements";
  import { tableAttrs, tableTableAttrs } from "./table-attrs.js";

  /** Props of `Table`: the `<table>` attributes, `as`, and `rootProps`. */
  export interface TableProps extends HTMLTableAttributes {
    /**
     * Attributes of the scroll container `<div>` around the table. To let
     * keyboard users scroll a wide table in every browser, pass
     * `{ tabindex: 0, role: "region", "aria-label": "…" }`.
     */
    rootProps?: Omit<HTMLAttributes<HTMLDivElement>, "children">;
    /**
     * Host tag of the table.
     * @default "table"
     */
    as?: string;
  }

  let { children, as = "table", rootProps, ...props }: TableProps = $props();
  const root = tableAttrs();
  const look = tableTableAttrs();
</script>

<div {...root} {...rootProps}>
  <svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
</div>
