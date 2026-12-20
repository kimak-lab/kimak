<!-- A select with a placeholder, a disabled option, a separator, and a group. -->
<script lang="ts">
  import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    type SelectProps,
  } from "../index.js";
  import { fruits } from "./fruits.js";

  let {
    value = $bindable(),
    open = $bindable(),
    ...props
  }: Omit<SelectProps, "children"> = $props();
</script>

<Select items={fruits} bind:value bind:open {...props}>
  <SelectTrigger aria-label="Fruit" class="trigger">
    <SelectValue placeholder="Pick a fruit" />
  </SelectTrigger>
  <SelectContent class="panel">
    <SelectItem value="apple" class="row">Apple</SelectItem>
    <SelectItem value="cherry" disabled>Cherry</SelectItem>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Stone fruit</SelectLabel>
      <SelectItem value="plum">Plum</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>
