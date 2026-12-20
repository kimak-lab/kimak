<script lang="ts">
  import { Toaster } from "../index.js";
  import type { ToasterProps } from "../types.js";

  let props: ToasterProps = $props();
</script>

<button type="button">Outside</button>
<Toaster {...props} />
