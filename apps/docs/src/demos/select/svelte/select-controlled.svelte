<script lang="ts">
  import {
    Button,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@kimak/ui-svelte";

  const fruits = [
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
    { value: "blueberry", label: "Blueberry" },
  ];

  let fruit = $state("apple");
</script>

<Select bind:value={fruit} items={fruits}>
  <SelectTrigger aria-label="Fruit" class="w-48">
    <SelectValue placeholder="Pick a fruit" />
  </SelectTrigger>
  <SelectContent>
    {#each fruits as item (item.value)}
      <SelectItem value={item.value}>{item.label}</SelectItem>
    {/each}
  </SelectContent>
</Select>
<Button variant="outline" onPress={() => (fruit = "blueberry")}>Set to Blueberry</Button>
<Button variant="ghost" onPress={() => (fruit = "")}>Clear</Button>
<p class="text-sm text-muted-foreground">Value: {JSON.stringify(fruit)}</p>
