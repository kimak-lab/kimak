<!--
  @component
  The `role="alert"` error message. Mounted while the field is invalid, with
  `forceMount`, and until its exit animation finishes when the field turns
  valid. The control's `aria-describedby` points at it only while the field is
  invalid.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useFieldContext } from "./context.js";
  import type { FieldErrorProps } from "./types.js";

  let { children, as = "div", forceMount = false, ...rest }: FieldErrorProps = $props();
  const { getApi } = useFieldContext();
  const presence = usePresence(() => ({ present: getApi().invalid, forceMount }));
  const merged = $derived(mergeProps(getApi().getErrorProps(), { ref: presence.ref }, rest));
</script>

{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {@render children?.()}
  </svelte:element>
{/if}
