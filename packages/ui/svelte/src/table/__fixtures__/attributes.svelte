<script lang="ts">
  import { Table, TableBody, TableCell, TableRow } from "../index.js";
</script>

<Table
  aria-label="Invoices"
  class="min-w-96"
  rootProps={{ tabindex: 0, role: "region", "aria-label": "Invoices, scrollable" }}
>
  <TableBody>
    <TableRow class="row" data-testid="row">
      <TableCell id="first">INV001</TableCell>
    </TableRow>
  </TableBody>
</Table>
