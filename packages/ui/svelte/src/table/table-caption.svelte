<!--
  @component
  The title of the table, a `<caption>`. It names the table for assistive
  technology; the recipe shows it below the table. Render it as the first
  child of `Table`. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { tableCaptionAttrs } from "./table-attrs.js";

  /** Props of `TableCaption`: the host element's attributes and `as`. */
  export interface TableCaptionProps extends HTMLAttributes<HTMLTableCaptionElement> {
    /**
     * Host tag.
     * @default "caption"
     */
    as?: string;
  }

  let { children, as = "caption", ...props }: TableCaptionProps = $props();
  const look = tableCaptionAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
