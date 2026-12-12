<!--
  @component
  A checkbox in one tag: the `role="checkbox"` button with its indicator
  inside, and the hidden native input that submits, resets, and validates
  with the form. Children become the indicator content, such as an icon;
  with no children the Tailwind recipe draws the check and the dash. Supports
  `bind:checked` next to `onCheckedChange`. Inside a `Field` it is the field's
  control: the `FieldLabel` names it and the field's state reaches it.

  `Checkbox.Root` and `Checkbox.Indicator` are the headless parts, for a
  custom layout.

  ```svelte
  <Field orientation="horizontal">
    <Checkbox name="terms" required bind:checked={accepted} />
    <FieldLabel>Accept the terms</FieldLabel>
  </Field>
  ```
-->
<script lang="ts">
  import {
    CheckboxIndicator,
    CheckboxRoot,
    type CheckboxIndicatorProps,
    type CheckboxRootProps,
  } from "@kimak/headless-svelte/checkbox";

  /** Props of `Checkbox`: the headless root props, plus props for the indicator. */
  export interface CheckboxProps extends CheckboxRootProps {
    /**
     * Props forwarded to the indicator `<span>`, such as `forceMount` or a
     * `class`.
     */
    indicatorProps?: Omit<CheckboxIndicatorProps, "children">;
  }

  let { checked = $bindable(), children, indicatorProps = {}, ...props }: CheckboxProps = $props();
</script>

<CheckboxRoot bind:checked {...props}>
  <CheckboxIndicator {...indicatorProps}>
    {@render children?.()}
  </CheckboxIndicator>
</CheckboxRoot>
