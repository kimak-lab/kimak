<!--
  @component
  One option of a `RadioGroup` in one tag: the `role="radio"` button with its
  indicator inside, and the hidden native radio after it. Children become the
  indicator content, such as an icon; with no children the Tailwind recipe
  draws a dot. Give it an `id` for a `<label for>`, or wrap it in a `<label>`;
  items have no generated id.
-->
<script lang="ts">
  import {
    RadioGroupIndicator,
    RadioGroupItem as RadioGroupItemPart,
    type RadioGroupIndicatorProps,
    type RadioGroupItemProps as RadioGroupItemPartProps,
  } from "@kimak/headless-svelte/radio-group";

  /** Props of `RadioGroupItem`: the headless item props, plus props for the indicator. */
  export interface RadioGroupItemProps extends RadioGroupItemPartProps {
    /**
     * Props forwarded to the indicator `<span>`, such as `forceMount` or a
     * `class`.
     */
    indicatorProps?: Omit<RadioGroupIndicatorProps, "children">;
  }

  let { children, indicatorProps = {}, ...props }: RadioGroupItemProps = $props();
</script>

<RadioGroupItemPart {...props}>
  <!-- Without children the indicator gets no snippet, so it stays empty for the recipe's dot. -->
  {#if children}
    <RadioGroupIndicator {...indicatorProps}>
      {@render children()}
    </RadioGroupIndicator>
  {:else}
    <RadioGroupIndicator {...indicatorProps} />
  {/if}
</RadioGroupItemPart>
