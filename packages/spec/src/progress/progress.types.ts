/**
 * The semantic props of the progress bar. Its look prop, `size`, is in `progressLook`; all of
 * them feed `progressAttrs()`.
 */
export interface ProgressProps {
  /**
   * How far the task has come, from 0 to `max`. A value outside that range is clamped to it.
   * `null`, or omitting it, means the task is running without a known end (indeterminate). A
   * value that is not a finite number is treated the same way.
   */
  value?: number | null;
  /**
   * The value that means the task is complete. It must be a finite number greater than 0: any
   * other value makes the bar indeterminate instead of writing nonsense to the DOM.
   * @default 100
   */
  max?: number;
}
