<!--
  @component
  The group of header rows, a `<thead>`. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { tableHeaderAttrs } from "./table-attrs.js";

  /** Props of `TableHeader`: the host element's attributes and `as`. */
  export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
    /**
     * Host tag.
     * @default "thead"
     */
    as?: string;
  }

  let { children, as = "thead", ...props }: TableHeaderProps = $props();
  const look = tableHeaderAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
