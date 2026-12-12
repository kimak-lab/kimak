<script setup lang="ts">
import { ref } from "vue";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kimak/ui-vue";

const people = [
  { id: "ada", name: "Ada Lovelace", role: "Engineer" },
  { id: "grace", name: "Grace Hopper", role: "Admiral" },
  { id: "alan", name: "Alan Turing", role: "Researcher" },
];

const selected = ref<string[]>(["grace"]);
</script>

<template>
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
      <TableRow v-for="person in people" :key="person.id" :selected="selected.includes(person.id)">
        <TableCell>
          <input
            v-model="selected"
            type="checkbox"
            :value="person.id"
            :aria-label="`Select ${person.name}`"
            class="size-4 accent-primary align-middle"
          />
        </TableCell>
        <TableCell class="font-medium">{{ person.name }}</TableCell>
        <TableCell>{{ person.role }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
