/**
 * The semantic props of the separator. Its look prop, `orientation`, is in `separatorLook`; both
 * feed `separatorAriaAttrs()`.
 */
export interface SeparatorProps {
  /**
   * Hides the line from assistive technology (`role="none"`). Set it to `false` when the line
   * divides content into sections that a screen reader should announce (`role="separator"`).
   * @default true
   */
  decorative?: boolean;
}
