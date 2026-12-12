<!--
  @component
  A small label for a status, a category, or a count. Renders a `<span>`;
  use `as="a"` or `as="button"` to make it a link or a button, which also
  gets a hover style and a focus ring. Look-only: no machine.

  ```svelte
  <Badge variant="secondary">Beta</Badge>
  <Badge as="a" href="/inbox">3 unread</Badge>
  ```
-->
<script lang="ts">
  import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
  import { badgeAttrs, type BadgeVariant } from "./badge-attrs.js";

  /**
   * Props of `Badge`: the host element's attributes (with the link and button
   * ones `as` needs), `variant`, and `as`.
   */
  export interface BadgeProps
    extends
      HTMLAttributes<HTMLElement>,
      Pick<HTMLAnchorAttributes, "href" | "target" | "rel">,
      Pick<HTMLButtonAttributes, "type" | "disabled"> {
    /**
     * The colors, written as `data-variant`. A `data-variant` attribute
     * passed directly wins.
     * @default "default"
     */
    variant?: BadgeVariant;
    /**
     * Host tag, such as `as="a"` with `href` for a link.
     * @default "span"
     */
    as?: string;
  }

  let { children, variant, as = "span", ...props }: BadgeProps = $props();
  const look = $derived(badgeAttrs({ variant }));
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
