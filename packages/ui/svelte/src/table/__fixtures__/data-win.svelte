<script lang="ts">
  import { Table, TableBody, TableCell, TableRow } from "../index.js";
</script>

<Table data-slot="custom" rootProps={{ "data-scope": "custom" }}>
  <TableBody>
    <TableRow data-selected="">
      <TableCell>INV001</TableCell>
    </TableRow>
  </TableBody>
</Table>
