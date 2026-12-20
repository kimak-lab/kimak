import type { CssInJs } from "./types";

/**
 * The design tokens of `theme.css`, as `var()` references for recipes. Recipes use these instead
 * of literal colors so an app restyles every component by overriding the CSS variables (light
 * in `:root`, dark in `.dark`).
 */
export const tokens = {
  background: "var(--background)",
  foreground: "var(--foreground)",
  card: "var(--card)",
  cardForeground: "var(--card-foreground)",
  popover: "var(--popover)",
  popoverForeground: "var(--popover-foreground)",
  primary: "var(--primary)",
  primaryForeground: "var(--primary-foreground)",
  secondary: "var(--secondary)",
  secondaryForeground: "var(--secondary-foreground)",
  muted: "var(--muted)",
  mutedForeground: "var(--muted-foreground)",
  accent: "var(--accent)",
  accentForeground: "var(--accent-foreground)",
  destructive: "var(--destructive)",
  // The colors of a status mark (a toast's success, warning, and info). They are for small
  // graphics drawn on the card or popover surface, not for text: each one keeps 3:1 against it
  // (WCAG 1.4.11) in the light and the dark theme.
  success: "var(--success)",
  warning: "var(--warning)",
  info: "var(--info)",
  border: "var(--border)",
  input: "var(--input)",
  // The boundary of a control that has no fill of its own while it is off: a checkbox or radio
  // border, the track of a switch that is off. `--input`, the border of text fields, is too
  // faint for them: the boundary that identifies a control needs 3:1 against the surface
  // (WCAG 1.4.11). `theme.css` derives it from the foreground and the background.
  controlBorder: "var(--control-border)",
  ring: "var(--ring)",
  // The radius scale is derived from `--radius` in `theme.css`, so one override rescales it.
  radiusSm: "var(--radius-sm)",
  radiusMd: "var(--radius-md)",
  radiusLg: "var(--radius-lg)",
  radiusXl: "var(--radius-xl)",
  radius2xl: "var(--radius-2xl)",
  radius3xl: "var(--radius-3xl)",
  radius4xl: "var(--radius-4xl)",
} as const;

/**
 * Returns `color` at `percent` opacity, as `color-mix()` so it works on any token, including
 * colors that are already `oklch()` or carry their own alpha.
 *
 * @example
 * ```ts
 * mix(tokens.primary, 90); // "color-mix(in oklab, var(--primary) 90%, transparent)"
 * ```
 */
export function mix(color: string, percent: number): string {
  return `color-mix(in oklab, ${color} ${percent}%, transparent)`;
}

/**
 * The focus ring of interactive parts: a colored border plus a soft 3px halo. Spread it into a
 * `:focus-visible` rule. It replaces the outline, so it must never be used without a visible
 * shadow.
 *
 * @param color - The ring color.
 * @default color tokens.ring
 */
export function focusRing(color: string = tokens.ring): CssInJs {
  return {
    outline: "none",
    borderColor: color,
    boxShadow: `0 0 0 3px ${mix(color, 50)}`,
  };
}
