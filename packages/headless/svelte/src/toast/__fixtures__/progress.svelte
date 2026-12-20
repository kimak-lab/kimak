<script lang="ts">
  import { useToast } from "../index.js";

  const getToast = useToast();
</script>

<progress
  value={Number(getToast().meta?.progress)}
  max={100}
  aria-label={String(getToast().meta?.icon)}
></progress>
