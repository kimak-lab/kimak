<script setup lang="ts">
import { useId } from "vue";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@kimak/ui-vue";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const regions = [
  { name: "North", sales: [12, 14, 13, 17, 19, 22, 25, 24, 21, 18, 16, 20] },
  { name: "South", sales: [9, 10, 12, 11, 14, 15, 18, 19, 17, 15, 13, 16] },
];

const captionId = useId();
</script>

<template>
  <Table
    class="min-w-4xl"
    :root-props="{ tabindex: 0, role: 'region', 'aria-labelledby': captionId }"
  >
    <TableCaption :id="captionId">Monthly sales, in thousands of units.</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Region</TableHead>
        <TableHead v-for="month in months" :key="month" class="text-end">{{ month }}</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="region in regions" :key="region.name">
        <TableHead scope="row">{{ region.name }}</TableHead>
        <TableCell
          v-for="(value, index) in region.sales"
          :key="months[index]"
          class="text-end tabular-nums"
        >
          {{ value }}
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
