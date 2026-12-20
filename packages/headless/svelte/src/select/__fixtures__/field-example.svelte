<!-- A field with a label, a description, and an error around a select, in a form. -->
<script lang="ts">
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../../field/index.js";
  import type { FieldRootProps } from "../../field/types.js";
  import {
    SelectContent,
    SelectIcon,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
    SelectValue,
    type SelectRootProps,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Option from "./option.svelte";

  let {
    select = {},
    ...fieldProps
  }: Omit<FieldRootProps, "children"> & { select?: Omit<SelectRootProps, "children"> } = $props();
</script>

<form aria-label="Order">
  <FieldRoot {...fieldProps}>
    <FieldLabel>Fruit</FieldLabel>
    <SelectRoot name="fruit" items={fruitItems} {...select}>
      <SelectTrigger>
        <SelectValue placeholder="Pick a fruit" />
        <SelectIcon />
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner>
          <SelectContent>
            <Option value="apple" label="Apple" />
            <Option value="cherry" label="Cherry" />
          </SelectContent>
        </SelectPositioner>
      </SelectPortal>
    </SelectRoot>
    <FieldDescription>Pick the one you like most.</FieldDescription>
    <FieldError>Pick a fruit.</FieldError>
  </FieldRoot>
</form>
