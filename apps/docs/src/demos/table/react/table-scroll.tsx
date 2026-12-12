"use client";

import { useId } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@kimak/ui-react";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const regions = [
  { name: "North", sales: [12, 14, 13, 17, 19, 22, 25, 24, 21, 18, 16, 20] },
  { name: "South", sales: [9, 10, 12, 11, 14, 15, 18, 19, 17, 15, 13, 16] },
];

export default function TableScroll() {
  const captionId = useId();
  return (
    <Table
      className="min-w-4xl"
      rootProps={{ tabIndex: 0, role: "region", "aria-labelledby": captionId }}
    >
      <TableCaption id={captionId}>Monthly sales, in thousands of units.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Region</TableHead>
          {months.map((month) => (
            <TableHead key={month} className="text-end">
              {month}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {regions.map((region) => (
          <TableRow key={region.name}>
            <TableHead scope="row">{region.name}</TableHead>
            {region.sales.map((value, index) => (
              <TableCell key={months[index]} className="text-end tabular-nums">
                {value}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
