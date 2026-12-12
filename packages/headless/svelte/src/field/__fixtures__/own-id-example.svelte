<script lang="ts">
  import { FieldControl, FieldLabel, FieldRoot } from "../index.js";
  import FakeControl from "./fake-control.svelte";

  let {
    id,
    labelFor,
    custom = false,
  }: {
    /** The id given to the control. */
    id: string;
    /** A `for` given to the label. */
    labelFor?: string;
    /** Renders the test-only control with a machine instead of `FieldControl`. */
    custom?: boolean;
  } = $props();
</script>

<FieldRoot>
  <FieldLabel for={labelFor}>Email</FieldLabel>
  {#if custom}
    <FakeControl {id} />
  {:else}
    <FieldControl {id} />
  {/if}
</FieldRoot>
