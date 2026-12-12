// Styles Card: a bordered surface in the card colors whose parts share one spacing variable, a
// header grid that puts an action in a column at the end, and a compact size.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { cardAnatomy } from "../../../spec/src/card/card.anatomy";
import { cardSizes, type CardSize } from "../../../spec/src/card/card.look";
import { assertNever } from "../assert-never";
import { mix, tokens } from "../theme";
import type { CssInJs } from "../types";

/** The variable every part reads for its spacing, so one override rescales the card. */
const SPACING = "--kimak-card-spacing";

/** The spacing of one size. */
function sizeSpacing(size: CardSize): string {
  switch (size) {
    case "sm":
      return "1rem";
    case "md":
      return "1.5rem";
    default:
      return assertNever(size, "card size");
  }
}

/**
 * The Card recipe. Size rules come from the spec's `cardSizes`. The root sets
 * `--kimak-card-spacing`; the gap between parts, the root's block padding, and the inline padding
 * of header, content, and footer read it.
 */
export function cardRecipe(): CssInJs {
  const root = cardAnatomy.root.selector;
  const header = cardAnatomy.header.selector;
  const title = cardAnatomy.title.selector;
  const description = cardAnatomy.description.selector;
  const action = cardAnatomy.action.selector;
  const content = cardAnatomy.content.selector;
  const footer = cardAnatomy.footer.selector;
  const spacing = `var(${SPACING})`;

  const recipe: CssInJs = {
    [root]: {
      [SPACING]: sizeSpacing("md"),
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      gap: spacing,
      paddingBlock: spacing,
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: tokens.border,
      borderRadius: tokens.radiusXl,
      backgroundColor: tokens.card,
      color: tokens.cardForeground,
      boxShadow: `0 1px 3px 0 ${mix("black", 10)}, 0 1px 2px -1px ${mix("black", 10)}`,
    },
    [header]: {
      display: "grid",
      gridAutoRows: "min-content",
      gridTemplateRows: "auto auto",
      alignItems: "start",
      gap: "0.375rem",
      paddingInline: spacing,
    },
    // The action takes a column at the end only when there is one, so a header without an
    // action keeps the full width for its text.
    [`${header}:has(> ${action})`]: {
      gridTemplateColumns: "minmax(0, 1fr) auto",
    },
    [title]: {
      margin: "0",
      fontSize: "1rem",
      lineHeight: "1.25",
      fontWeight: "600",
    },
    [description]: {
      margin: "0",
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
      color: tokens.mutedForeground,
    },
    [action]: {
      gridColumnStart: "2",
      gridRow: "1 / span 2",
      alignSelf: "start",
      justifySelf: "end",
    },
    [content]: {
      paddingInline: spacing,
    },
    [footer]: {
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      paddingInline: spacing,
    },
  };

  for (const size of cardSizes) {
    recipe[`${root}[data-size="${size}"]`] = { [SPACING]: sizeSpacing(size) };
  }

  // The compact card also shrinks its title, as in shadcn's `size="sm"`.
  recipe[`${root}[data-size="sm"] ${title}`] = { fontSize: "0.875rem" };

  return recipe;
}
