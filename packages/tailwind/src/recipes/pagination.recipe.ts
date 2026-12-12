// Styles Pagination: a centered row of links in the Button look. Page links are ghost icon
// buttons, the current page is an outline button, and previous / next are ghost buttons with a
// chevron drawn in CSS while they hold no icon. The ellipsis shows three dots while it is empty.

// Deep import: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { paginationAnatomy } from "../../../spec/src/pagination/pagination.anatomy";
import { chevronGlyph, chevronGlyphRtl, dotsGlyph } from "../glyphs";
import { focusRing } from "../theme";
import type { CssInJs } from "../types";
import { buttonChrome, buttonVariantLook } from "./button.recipe";

/** The Pagination recipe, close to shadcn/ui's pagination. */
export function paginationRecipe(): CssInJs {
  const root = paginationAnatomy.root.selector;
  const content = paginationAnatomy.content.selector;
  const link = paginationAnatomy.link.selector;
  const previous = paginationAnatomy.previous.selector;
  const next = paginationAnatomy.next.selector;
  const ellipsis = paginationAnatomy.ellipsis.selector;
  const links = [link, previous, next];
  const every = (suffix: string) => links.map((selector) => `${selector}${suffix}`).join(", ");
  // A router may set aria-current itself (Vue Router does), so it counts like `active`.
  const current = `${link}[data-active], ${link}[aria-current="page"]`;
  const currentWith = (prefix: string, suffix: string) =>
    `${prefix}${link}[data-active]${suffix}, ${prefix}${link}[aria-current="page"]${suffix}`;
  // Links wear the Button look: ghost, and outline for the current page.
  const ghost = buttonVariantLook("ghost");
  const outline = buttonVariantLook("outline");

  return {
    [root]: {
      display: "flex",
      justifyContent: "center",
      width: "100%",
      marginInline: "auto",
    },
    [content]: {
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: "0.25rem",
      margin: "0",
      padding: "0",
      listStyle: "none",
    },
    [every("")]: { ...buttonChrome(), ...ghost.rest },
    // The Button chrome sets the cursor of a button. These are links, so they keep a link cursor.
    [every(":any-link")]: { cursor: "pointer" },
    // Square like the Button `icon` size, and wider for page numbers of four digits.
    [link]: {
      minWidth: "2.25rem",
      paddingBlock: "0",
      paddingInline: "0.25rem",
    },
    [`${previous}, ${next}`]: {
      gap: "0.25rem",
      paddingInline: "0.625rem",
    },
    [every(" svg")]: {
      pointerEvents: "none",
      flexShrink: "0",
      width: "1rem",
      height: "1rem",
    },
    [`${previous}:not(:has(svg))::before`]: chevronGlyph("inline-start", "0.375rem"),
    [`${previous}:not(:has(svg)):dir(rtl)::before`]: chevronGlyphRtl("inline-start"),
    [`${next}:not(:has(svg))::after`]: chevronGlyph("inline-end", "0.375rem"),
    [`${next}:not(:has(svg)):dir(rtl)::after`]: chevronGlyphRtl("inline-end"),
    [every(":hover")]: ghost.hover,
    [`.dark ${link}:hover, .dark ${previous}:hover, .dark ${next}:hover`]: ghost.darkHover ?? {},
    [current]: outline.rest,
    [currentWith(".dark ", "")]: outline.dark ?? {},
    [currentWith("", ":hover")]: outline.hover,
    [currentWith(".dark ", ":hover")]: outline.darkHover ?? {},
    [every("[data-disabled]")]: {
      pointerEvents: "none",
      opacity: "0.5",
    },
    [ellipsis]: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "2.25rem",
      height: "2.25rem",
    },
    [`${ellipsis} > svg`]: {
      width: "1rem",
      height: "1rem",
    },
    [`${ellipsis}:empty::before`]: dotsGlyph(),
    // Last: the current-page rules have the same specificity and set `border-color` and
    // `box-shadow`, so an earlier focus rule would lose its ring.
    [every(":focus-visible")]: focusRing(),
  };
}
