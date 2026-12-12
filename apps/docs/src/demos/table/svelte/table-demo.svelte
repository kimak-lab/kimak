<script lang="ts">
  import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
  } from "@kimak/ui-svelte";

  const invoices = [
    { invoice: "INV001", status: "Paid", method: "Credit card", amount: "$250.00" },
    { invoice: "INV002", status: "Pending", method: "PayPal", amount: "$150.00" },
    { invoice: "INV003", status: "Unpaid", method: "Bank transfer", amount: "$350.00" },
    { invoice: "INV004", status: "Paid", method: "Credit card", amount: "$450.00" },
    { invoice: "INV005", status: "Paid", method: "PayPal", amount: "$550.00" },
  ];
</script>

<Table>
  <TableCaption>A list of your recent invoices.</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead class="w-24">Invoice</TableHead>
      <TableHead>Status</TableHead>
      <TableHead>Method</TableHead>
      <TableHead class="text-end">Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {#each invoices as row (row.invoice)}
      <TableRow>
        <TableCell class="font-medium">{row.invoice}</TableCell>
        <TableCell>{row.status}</TableCell>
        <TableCell>{row.method}</TableCell>
        <TableCell class="text-end">{row.amount}</TableCell>
      </TableRow>
    {/each}
  </TableBody>
  <TableFooter>
    <TableRow>
      <TableCell colspan={3}>Total</TableCell>
      <TableCell class="text-end">$1,750.00</TableCell>
    </TableRow>
  </TableFooter>
</Table>
