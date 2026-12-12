<!--
  @component
  A callout for a message that needs attention. It is static by default: pass
  `role="status"` or `role="alert"` when it appears in response to something
  the user did. Look-only: no machine.

  ```svelte
  <Alert variant="destructive" role="alert">
    <AlertTitle>Payment failed</AlertTitle>
    <AlertDescription>Check your card details and try again.</AlertDescription>
  </Alert>
  ```
-->
<script lang="ts">
  import { alertAttrs } from "./alert-attrs.js";
  import type { AlertProps } from "./types.js";

  let { children, variant, as = "div", ...props }: AlertProps = $props();
  const look = $derived(alertAttrs({ variant }));
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
