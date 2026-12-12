<script lang="ts">
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kimak/ui-svelte";

  const people = [
    { id: "ada", name: "Ada Lovelace", role: "Engineer" },
    { id: "grace", name: "Grace Hopper", role: "Admiral" },
    { id: "alan", name: "Alan Turing", role: "Researcher" },
  ];

  let selected = $state(["grace"]);
</script>

<Table aria-label="Team members">
  <TableHeader>
    <TableRow>
      <TableHead class="w-8">
        <span class="sr-only">Selected</span>
      </TableHead>
      <TableHead>Name</TableHead>
      <TableHead>Role</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {#each people as person (person.id)}
      <TableRow selected={selected.includes(person.id)}>
        <TableCell>
          <input
            type="checkbox"
            value={person.id}
            aria-label="Select {person.name}"
            bind:group={selected}
            class="size-4 accent-primary align-middle"
          />
        </TableCell>
        <TableCell class="font-medium">{person.name}</TableCell>
        <TableCell>{person.role}</TableCell>
      </TableRow>
    {/each}
  </TableBody>
</Table>
