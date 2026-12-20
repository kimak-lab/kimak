<!--
  @component
  A set of options of which at most one is checked: the headless
  `role="radiogroup"` root. It is one tab stop, the arrow keys move focus and
  check the item they land on, and the hidden native radios of its items
  submit, reset, and validate with a form. Name it with `aria-label`,
  `aria-labelledby`, or a `FieldLabel`; inside a `Field` it is the field's
  control. Supports `bind:value` next to `onValueChange`.

  `RadioGroup.Root` is the same root, `RadioGroup.Item` is `RadioGroupItem`,
  and `RadioGroup.Indicator` is the headless indicator for a custom item
  layout.

  ```svelte
  <RadioGroup aria-label="Density" name="density" bind:value={density}>
    <RadioGroupItem value="default" id="r1" />
    <Label for="r1">Default</Label>
    <RadioGroupItem value="comfortable" id="r2" />
    <Label for="r2">Comfortable</Label>
  </RadioGroup>
  ```
-->
<script lang="ts">
  import { RadioGroupRoot, type RadioGroupRootProps } from "@kimak/headless-svelte/radio-group";

  /** Props of `RadioGroup`: the headless root props. */
  export type RadioGroupProps = RadioGroupRootProps;

  let { value = $bindable(), children, ...props }: RadioGroupProps = $props();
</script>

<RadioGroupRoot bind:value {...props}>
  {@render children?.()}
</RadioGroupRoot>
