// Styles Breadcrumb: a wrapping row of muted links that turn to the foreground color on hover,
// the current page in the foreground color, and the separator chevron and the ellipsis dots,
// drawn in CSS while those parts are empty.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { breadcrumbAnatomy } from "../../../spec/src/breadcrumb/breadcrumb.anatomy";
import { chevronGlyph, chevronGlyphRtl, dotsGlyph } from "../glyphs";
import { focusRing, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The Breadcrumb recipe, close to shadcn/ui's breadcrumb. */
export function breadcrumbRecipe(): CssInJs {
  const list = breadcrumbAnatomy.list.selector;
  const item = breadcrumbAnatomy.item.selector;
  const link = breadcrumbAnatomy.link.selector;
  const page = breadcrumbAnatomy.page.selector;
  const separator = breadcrumbAnatomy.separator.selector;
  const ellipsis = breadcrumbAnatomy.ellipsis.selector;

  return {
    [list]: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "0.375rem",
      margin: "0",
      padding: "0",
      listStyle: "none",
      color: tokens.mutedForeground,
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
      overflowWrap: "break-word",
      "@media (min-width: 40rem)": {
        gap: "0.625rem",
      },
    },
    [item]: {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.375rem",
    },
    [link]: {
      color: "inherit",
      textDecorationLine: "none",
      borderRadius: tokens.radiusSm,
      outline: "none",
      transition: "color 150ms, box-shadow 150ms",
    },
    [`${link}:hover`]: {
      color: tokens.foreground,
    },
    [`${link}:focus-visible`]: focusRing(),
    [page]: {
      color: tokens.foreground,
      fontWeight: "400",
      textDecorationLine: "none",
    },
    [`${page}:focus-visible`]: {
      ...focusRing(),
      borderRadius: tokens.radiusSm,
    },
    [separator]: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: "0.875rem",
      height: "0.875rem",
    },
    [`${separator} > svg`]: {
      width: "0.875rem",
      height: "0.875rem",
    },
    [`${separator}:empty::before`]: chevronGlyph("inline-end", "0.3125rem"),
    [`${separator}:empty:dir(rtl)::before`]: chevronGlyphRtl("inline-end"),
    [ellipsis]: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "1.25rem",
      height: "1.25rem",
    },
    [`${ellipsis} > svg`]: {
      width: "1rem",
      height: "1rem",
    },
    [`${ellipsis}:empty::before`]: dotsGlyph(),
  };
}
