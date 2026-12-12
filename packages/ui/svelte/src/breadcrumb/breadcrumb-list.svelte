<!--
  @component
  The ordered list of breadcrumb items, an `<ol>`. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLOlAttributes } from "svelte/elements";
  import { breadcrumbListAttrs } from "./breadcrumb-attrs.js";

  /** Props of `BreadcrumbList`: the host element's attributes and `as`. */
  export interface BreadcrumbListProps extends HTMLOlAttributes {
    /**
     * Host tag.
     * @default "ol"
     */
    as?: string;
  }

  let { children, as = "ol", ...props }: BreadcrumbListProps = $props();
  const look = breadcrumbListAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
