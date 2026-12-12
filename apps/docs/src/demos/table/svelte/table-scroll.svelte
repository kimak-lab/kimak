<script lang="ts">
  import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@kimak/ui-svelte";

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const regions = [
    { name: "North", sales: [12, 14, 13, 17, 19, 22, 25, 24, 21, 18, 16, 20] },
    { name: "South", sales: [9, 10, 12, 11, 14, 15, 18, 19, 17, 15, 13, 16] },
  ];

  const captionId = $props.id();
</script>

<Table class="min-w-4xl" rootProps={{ tabindex: 0, role: "region", "aria-labelledby": captionId }}>
  <TableCaption id={captionId}>Monthly sales, in thousands of units.</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Region</TableHead>
      {#each months as month (month)}
        <TableHead class="text-end">{month}</TableHead>
      {/each}
    </TableRow>
  </TableHeader>
  <TableBody>
    {#each regions as region (region.name)}
      <TableRow>
        <TableHead scope="row">{region.name}</TableHead>
        {#each region.sales as value, index (months[index])}
          <TableCell class="text-end tabular-nums">{value}</TableCell>
        {/each}
      </TableRow>
    {/each}
  </TableBody>
</Table>
