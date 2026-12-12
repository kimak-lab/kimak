import type { ComponentSpec } from "../types.js";
import { breadcrumbAria, breadcrumbKeyboard } from "./breadcrumb.a11y.js";
import type { BreadcrumbPart } from "./breadcrumb.anatomy.js";
import { breadcrumbParts } from "./breadcrumb.parts.js";

/** The full contract of the breadcrumb. */
export const breadcrumbSpec = {
  name: "breadcrumb",
  kind: "look",
  description:
    "The trail of links from the top of a site to the current page. Look-only: it has no machine and renders a nav landmark with an ordered list.",
  parts: breadcrumbParts,
  props: {},
  events: {},
  keyboard: breadcrumbKeyboard,
  aria: breadcrumbAria,
} as const satisfies ComponentSpec<BreadcrumbPart, never, never>;
