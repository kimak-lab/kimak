/**
 * Every sidebar group, in sidebar order. This list is the only place groups are defined: a docs
 * page names one in its `group` frontmatter, and the content schema rejects any other value.
 *
 * `Start` and `Guides` are ordered by each page's `order`. `Components` holds the components
 * index. The groups after it hold component pages and are always alphabetical.
 */
export const DOC_GROUPS = [
  "Start",
  "Guides",
  "Components",
  "Actions",
  "Forms",
  "Overlays",
  "Navigation",
  "Display",
] as const;

/** One of {@link DOC_GROUPS}. */
export type DocGroup = (typeof DOC_GROUPS)[number];

/** The groups that hold component pages, nested under "Components" in the sidebar. */
export const COMPONENT_GROUPS = [
  "Actions",
  "Forms",
  "Overlays",
  "Navigation",
  "Display",
] as const satisfies readonly DocGroup[];

/** One of {@link COMPONENT_GROUPS}. */
export type ComponentGroup = (typeof COMPONENT_GROUPS)[number];

export function isComponentGroup(group: DocGroup): group is ComponentGroup {
  return (COMPONENT_GROUPS as readonly DocGroup[]).includes(group);
}

/** The error shown when a page names a group that is not in {@link DOC_GROUPS}. */
export function unknownGroupMessage(value: unknown): string {
  return `Unknown docs group ${JSON.stringify(value)}. Use one of: ${DOC_GROUPS.join(", ")} (src/lib/groups.ts).`;
}
