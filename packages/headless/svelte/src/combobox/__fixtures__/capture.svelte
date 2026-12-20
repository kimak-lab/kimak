<script lang="ts">
  import { untrack } from "svelte";
  import { useCombobox } from "../index.js";

  let {
    onCapture,
  }: {
    onCapture: (api: {
      setValue: (next: string[]) => void;
      setInputValue: (next: string) => void;
    }) => void;
  } = $props();
  const getCombobox = useCombobox();
  // The getter is read when a setter is called, outside any effect.
  untrack(() => onCapture)({
    setValue: (next) => untrack(getCombobox).setValue(next),
    setInputValue: (next) => untrack(getCombobox).setInputValue(next),
  });
</script>
