// Styles Avatar: an inline-flex circle in the muted color that clips its children, in three sizes
// (`data-size`). The image fills it and covers it; the fallback fills it too and centers small
// medium-weight text in the muted foreground color. Nothing here is directional, so right-to-left
// needs no override. A group of overlapping avatars is not part of this recipe.

// Deep imports: jiti's plugin loader drops named re-exports from the @kimak/spec barrel.
import { avatarAnatomy } from "../../../spec/src/avatar/avatar.anatomy";
import { avatarSizes, type AvatarSize } from "../../../spec/src/avatar/avatar.look";
import { assertNever } from "../assert-never";
import { tokens } from "../theme";
import type { CssInJs } from "../types";

/** The width and height of the circle per size. */
function sizeLook(size: AvatarSize): CssInJs {
  switch (size) {
    case "sm":
      return { width: "1.5rem", height: "1.5rem" };
    case "md":
      return { width: "2rem", height: "2rem" };
    case "lg":
      return { width: "2.5rem", height: "2.5rem" };
    default:
      return assertNever(size, "avatar size");
  }
}

/** The fallback's text size per size: initials of two letters must fit the circle. */
function fallbackTextLook(size: AvatarSize): CssInJs {
  switch (size) {
    case "sm":
      return { fontSize: "0.75rem" };
    case "md":
      return { fontSize: "0.875rem" };
    case "lg":
      return { fontSize: "1rem" };
    default:
      return assertNever(size, "avatar size");
  }
}

/**
 * The Avatar recipe. Size rules come from the spec's `avatarSizes`; `md` is the default. The
 * image has no `display` of its own, so the `hidden` attribute it carries until it has loaded
 * keeps hiding it.
 */
export function avatarRecipe(): CssInJs {
  const root = avatarAnatomy.root.selector;
  const image = avatarAnatomy.image.selector;
  const fallback = avatarAnatomy.fallback.selector;

  const recipe: CssInJs = {
    [root]: {
      position: "relative",
      boxSizing: "border-box",
      display: "inline-flex",
      flexShrink: "0",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      borderRadius: "9999px",
      backgroundColor: tokens.muted,
      textAlign: "center",
      userSelect: "none",
      verticalAlign: "middle",
      ...sizeLook("md"),
    },
  };

  for (const size of avatarSizes) {
    recipe[`${root}[data-size="${size}"]`] = sizeLook(size);
  }

  recipe[image] = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };
  // An author rule on `img` (a reset that sets `display: block`) would beat the UA's
  // `[hidden]`, and the broken-image icon would show over the fallback.
  recipe[`${image}[hidden]`] = {
    display: "none",
  };

  recipe[fallback] = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
    borderRadius: "inherit",
    color: tokens.mutedForeground,
    fontWeight: "500",
    lineHeight: "1",
    ...fallbackTextLook("md"),
  };
  for (const size of avatarSizes) {
    recipe[`${root}[data-size="${size}"] ${fallback}`] = fallbackTextLook(size);
  }

  return recipe;
}
