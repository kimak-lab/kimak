/**
 * A CSS-in-JS object in the shape Tailwind's plugin API (`addBase`) accepts: selectors and
 * at-rules map to nested objects, properties (camelCase or custom `--*`) map to values.
 */
export interface CssInJs {
  [key: string]: string | string[] | CssInJs | CssInJs[];
}

/**
 * A recipe: returns the CSS that styles one component through its anatomy selectors. Every
 * selector it emits is scoped to that component's `data-scope`.
 */
export type Recipe = () => CssInJs;
