<!--
  @component
  A loading spinner (`aria-hidden`). Look-only: the animation is the Tailwind
  plugin's CSS keyframes. Announce the loading state on the control it sits
  in (for example `Button` with `loading`), not on the spinner.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { spinnerAttrs } from "./spinner-attrs.js";

  let { children, ...props }: HTMLAttributes<HTMLSpanElement> = $props();
  const look = spinnerAttrs();
</script>

<span {...look} aria-hidden="true" {...props}>{@render children?.()}</span>
