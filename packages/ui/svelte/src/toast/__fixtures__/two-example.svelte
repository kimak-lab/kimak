<script lang="ts">
  import type { ToasterStore } from "../index.js";
  import { Toaster } from "../index.js";

  let { mine }: { mine: ToasterStore } = $props();
</script>

<Toaster toaster={mine} />
<Toaster />
