<script lang="ts">
  import { Sheet, SheetContent, SheetTrigger } from "../index.js";
</script>

<Sheet>
  <SheetTrigger>Open filters</SheetTrigger>
  <SheetContent aria-label="Overlay" overlayProps={{ class: "backdrop" }} />
</Sheet>
