<!-- A parent that hears every request and keeps its value: a function binding whose getter never
     changes. The props reach the select. -->
<script lang="ts">
  import type { ComponentProps } from "svelte";
  import Example from "./example.svelte";
  import FormExample from "./form-example.svelte";
  import { fruitItems } from "./helpers.js";

  let {
    onValueChange,
    kept = "apple",
    inForm = false,
    ...rest
  }: Omit<ComponentProps<typeof Example>, "value"> & {
    onValueChange: (value: string) => void;
    /** The value the parent keeps. */
    kept?: string;
    inForm?: boolean;
  } = $props();
</script>

{#if inForm}
  <FormExample bind:value={() => kept, onValueChange} {...rest} />
{:else}
  <Example bind:value={() => kept, onValueChange} items={fruitItems} {...rest} />
{/if}
