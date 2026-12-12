// Styles Field: the layout of label, control, and messages in either orientation, the content
// column that groups them beside a control, the label (the Label look), the muted description,
// and the destructive error. The control keeps its own look: Input, Textarea, and other controls
// bring their recipes.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { fieldAnatomy } from "../../../spec/src/field/field.anatomy";
import { fieldOrientations, type FieldOrientation } from "../../../spec/src/field/field.look";
import { assertNever } from "../assert-never";
import { tokens } from "../theme";
import type { CssInJs } from "../types";
import { labelLook } from "./label.recipe";

/** The font size and line height of the field label: one line of label text. */
const LABEL_FONT_SIZE = "0.875rem";
const LABEL_LINE_HEIGHT = "1.375";

/** The rules of one orientation: a column with the label on top, or a row with the label beside. */
function orientationLayout(root: string, content: string, orientation: FieldOrientation): CssInJs {
  const field = `${root}[data-orientation="${orientation}"]`;
  switch (orientation) {
    case "vertical":
      return {
        [field]: {
          flexDirection: "column",
        },
      };
    case "horizontal":
      return {
        [field]: {
          flexDirection: "row",
          alignItems: "center",
          gap: "0.75rem",
        },
        // The label takes the free space, so a checkbox or a switch sits at the edge.
        [`${field} > ${fieldAnatomy.label.selector}`]: {
          flex: "1 1 auto",
        },
        // With a content column the text can run over several lines, so the control lines up
        // with the first line instead of the middle of the column.
        [`${field}:has(> ${content})`]: {
          alignItems: "flex-start",
        },
        // Centers a 1rem control (checkbox, radio) on the first line of label text; the default
        // switch is 0.15rem taller and lands within a pixel of center.
        [`${field}:has(> ${content}) > :not(${content})`]: {
          marginBlockStart: `calc((${LABEL_FONT_SIZE} * ${LABEL_LINE_HEIGHT} - 1rem) / 2)`,
        },
      };
    default:
      return assertNever(orientation, "field orientation");
  }
}

/**
 * The Field recipe. The label part uses `labelLook()` from the Label recipe, so a field label
 * and a standalone Label look the same. Orientation rules come from the spec's
 * `fieldOrientations`.
 */
export function fieldRecipe(): CssInJs {
  const root = fieldAnatomy.root.selector;
  const label = fieldAnatomy.label.selector;
  const description = fieldAnatomy.description.selector;
  const error = fieldAnatomy.error.selector;
  const content = fieldAnatomy.content.selector;

  const recipe: CssInJs = {
    [root]: {
      display: "flex",
      flexDirection: "column",
      gap: "0.5rem",
      width: "100%",
    },
  };

  for (const orientation of fieldOrientations) {
    Object.assign(recipe, orientationLayout(root, content, orientation));
  }

  // Takes the free space beside the control and lets long text wrap instead of pushing the
  // control out of the row.
  recipe[content] = {
    display: "flex",
    flexDirection: "column",
    gap: "0.375rem",
    flex: "1",
    minWidth: "0",
  };

  recipe[label] = {
    ...labelLook(),
    width: "fit-content",
    fontSize: LABEL_FONT_SIZE,
    lineHeight: LABEL_LINE_HEIGHT,
  };
  recipe[`${label}[data-invalid]`] = {
    color: tokens.destructive,
  };
  recipe[`${label}[data-disabled]`] = {
    opacity: "0.5",
  };
  recipe[description] = {
    margin: "0",
    fontSize: "0.875rem",
    lineHeight: "1.5",
    fontWeight: "400",
    color: tokens.mutedForeground,
  };
  recipe[`${description} a`] = {
    textDecorationLine: "underline",
    textUnderlineOffset: "4px",
  };
  recipe[`${description} a:hover`] = {
    color: tokens.primary,
  };
  recipe[error] = {
    margin: "0",
    fontSize: "0.875rem",
    lineHeight: "1.5",
    fontWeight: "400",
    color: tokens.destructive,
  };

  return recipe;
}
