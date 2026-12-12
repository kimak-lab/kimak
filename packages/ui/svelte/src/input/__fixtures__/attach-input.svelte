<script lang="ts">
  import { Input } from "../index.js";

  let { onNode }: { onNode: (node: HTMLInputElement) => void } = $props();
</script>

<Input {@attach (node) => onNode(node)} type="email" placeholder="you@example.com" class="wide" />
