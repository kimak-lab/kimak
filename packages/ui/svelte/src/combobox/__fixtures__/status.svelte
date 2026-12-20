<script lang="ts">
  import { useCombobox } from "../index.js";

  const getCombobox = useCombobox();
  const text = $derived(
    getCombobox().value.map(getCombobox().getValueLabel).join(", ") || "nothing",
  );
</script>

<output>{text}</output>
