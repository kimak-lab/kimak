<!--
  @component
  A bar that shows how far a task has come, or that it is running without a known end. Renders
  the `progressbar` root with its indicator inside. It is not interactive and renders no
  children. Pass `aria-label` or `aria-labelledby` for the accessible name, and `aria-valuetext`
  when a percentage is not the right wording. Look-only: no machine.

  ```svelte
  <Progress value={42} aria-label="Uploading photos" />
  <Progress aria-label="Loading" />
  ```
-->
<script lang="ts">
  import { mergeProps, normalizeProps } from "@kimak/headless-svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { progressAttrs, progressIndicatorAttrs, type ProgressSize } from "./progress-attrs.js";

  /**
   * Props of `Progress`: the host element's attributes without `children` (the bar renders its
   * own indicator), `value`, `max`, `size`, and `as`.
   *
   * The bar needs an accessible name: pass `aria-label`, or `aria-labelledby` that points at a
   * visible label. Pass `aria-valuetext` when a percentage is not the right wording.
   */
  export interface ProgressProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
    /**
     * How far the task has come, from 0 to `max`; a value outside that range is clamped to it.
     * `null`, omitted, or not a finite number means the task has no known end (indeterminate).
     */
    value?: number | null;
    /**
     * The value that means the task is complete. It must be a finite number greater than 0; any
     * other value makes the bar indeterminate.
     * @default 100
     */
    max?: number;
    /**
     * The thickness of the bar, written as `data-size`. A `data-size` attribute passed directly
     * wins.
     * @default "md"
     */
    size?: ProgressSize;
    /**
     * Host tag of the track, such as `as="section"`. The indicator is still rendered inside it.
     * @default "div"
     */
    as?: string;
  }

  let { value, max, size, as = "div", ...props }: ProgressProps = $props();
  // `progressAttrs()` writes `--kimak-progress-value` as a `style` object, which a spread would
  // not turn into a declaration (the spread also gives the typed attrs the index signature
  // `normalizeProps` takes). The adapter's `normalizeProps` serializes it to a string, and
  // `mergeProps` joins it with a consumer `style` string instead of letting one replace the other.
  const merged = $derived(
    mergeProps(normalizeProps.element({ ...progressAttrs({ value, max, size }) }), props),
  );
  const indicator = progressIndicatorAttrs();
</script>

<svelte:element this={as} {...merged}>
  <div {...indicator}></div>
</svelte:element>
