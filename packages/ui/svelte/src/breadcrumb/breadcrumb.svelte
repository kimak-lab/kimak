<!--
  @component
  The breadcrumb landmark, a `<nav>` named "Breadcrumb". Pass `aria-label`
  to name it in another language. Look-only: no machine.

  ```svelte
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Settings</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
  ```
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { breadcrumbAttrs } from "./breadcrumb-attrs.js";

  /** Props of `Breadcrumb`: the host element's attributes and `as`. */
  export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
    /**
     * Host tag.
     * @default "nav"
     */
    as?: string;
  }

  let { children, as = "nav", ...props }: BreadcrumbProps = $props();
  const look = breadcrumbAttrs();
  const semantics = { "aria-label": "Breadcrumb" } as const;
</script>

<svelte:element this={as} {...look} {...semantics} {...props}>
  {@render children?.()}
</svelte:element>
