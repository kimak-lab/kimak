<!-- A field with a label, a description, and an error around a combobox, in a form. -->
<script lang="ts">
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../../field/index.js";
  import type { FieldRootProps } from "../../field/types.js";
  import {
    ComboboxContent,
    ComboboxControl,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    ComboboxTrigger,
    type ComboboxRootProps,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Option from "./option.svelte";

  let {
    combobox = {},
    ...fieldProps
  }: Omit<FieldRootProps, "children"> & { combobox?: Omit<ComboboxRootProps, "children"> } =
    $props();
</script>

<form aria-label="Order">
  <FieldRoot {...fieldProps}>
    <FieldLabel>Fruit</FieldLabel>
    <ComboboxRoot name="fruit" items={fruitItems} {...combobox}>
      <ComboboxControl>
        <ComboboxInput placeholder="Search fruit" />
        <ComboboxTrigger aria-label="Show options" />
      </ComboboxControl>
      <ComboboxPortal>
        <ComboboxPositioner>
          <ComboboxContent>
            <ComboboxList>
              <Option value="apple" label="Apple" />
              <Option value="cherry" label="Cherry" />
            </ComboboxList>
          </ComboboxContent>
        </ComboboxPositioner>
      </ComboboxPortal>
    </ComboboxRoot>
    <FieldDescription>Pick the one you like most.</FieldDescription>
    <FieldError>Pick a fruit.</FieldError>
  </FieldRoot>
</form>
