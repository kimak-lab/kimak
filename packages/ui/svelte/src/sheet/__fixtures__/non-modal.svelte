<script lang="ts">
  import { Sheet, SheetContent, SheetTrigger } from "../index.js";
</script>

<Sheet modal={false}>
  <SheetTrigger>Open filters</SheetTrigger>
  <SheetContent aria-label="Filters" />
</Sheet>
<button type="button">Outside</button>
