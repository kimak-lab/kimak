<!-- Three plan items in a form, between a plain button and a submit button, so Tab has somewhere
     to come from and go, and Enter has a submit button to click. -->
<script lang="ts">
  import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from "../index.js";
  import type { RadioGroupRootProps } from "../types.js";

  const PLANS = { free: "Free", pro: "Pro", team: "Team" } as const;

  let {
    disabledItems = [],
    onFormSubmit,
    ...props
  }: Omit<RadioGroupRootProps, "children"> & {
    disabledItems?: string[];
    onFormSubmit?: (data: FormData) => void;
  } = $props();
</script>

<form
  aria-label="Plan form"
  onsubmit={(event) => {
    event.preventDefault();
    onFormSubmit?.(new FormData(event.currentTarget));
  }}
>
  <button type="button">Before</button>
  <RadioGroupRoot aria-label="Plan" name="plan" {...props}>
    {#each Object.entries(PLANS) as [value, label] (value)}
      <RadioGroupItem {value} aria-label={label} disabled={disabledItems.includes(value)}>
        <RadioGroupIndicator />
      </RadioGroupItem>
    {/each}
  </RadioGroupRoot>
  <button type="submit">Submit</button>
  <button type="reset">Reset</button>
</form>
