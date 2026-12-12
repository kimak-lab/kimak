<script lang="ts">
  import { FieldControl, FieldError, FieldLabel, FieldRoot } from "../index.js";

  let {
    labelRef,
    errorRef,
  }: {
    labelRef: (node: HTMLElement | null) => void;
    errorRef: (node: HTMLElement | null) => void;
  } = $props();

  let count = $state(0);
</script>

<FieldRoot invalid>
  <!-- `data-count` makes the parts re-derive their props on every click. -->
  <FieldLabel ref={labelRef} data-count={count}>Email</FieldLabel>
  <FieldControl />
  <FieldError ref={errorRef} data-count={count}>Required.</FieldError>
  <button type="button" onclick={() => (count += 1)}>Count {count}</button>
</FieldRoot>
