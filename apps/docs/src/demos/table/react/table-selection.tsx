"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kimak/ui-react";

const people = [
  { id: "ada", name: "Ada Lovelace", role: "Engineer" },
  { id: "grace", name: "Grace Hopper", role: "Admiral" },
  { id: "alan", name: "Alan Turing", role: "Researcher" },
];

export default function TableSelection() {
  const [selected, setSelected] = useState<string[]>(["grace"]);
  const toggle = (id: string) =>
    setSelected((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));

  return (
    <Table aria-label="Team members">
      <TableHeader>
        <TableRow>
          <TableHead className="w-8">
            <span className="sr-only">Selected</span>
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person) => (
          <TableRow key={person.id} selected={selected.includes(person.id)}>
            <TableCell>
              <input
                type="checkbox"
                aria-label={`Select ${person.name}`}
                checked={selected.includes(person.id)}
                onChange={() => toggle(person.id)}
                className="size-4 accent-primary align-middle"
              />
            </TableCell>
            <TableCell className="font-medium">{person.name}</TableCell>
            <TableCell>{person.role}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
