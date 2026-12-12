import { getCollection, type CollectionEntry } from "astro:content";
import { COMPONENT_GROUPS, DOC_GROUPS, isComponentGroup, type DocGroup } from "./groups";

/** One page of the docs collection. */
export type DocEntry = CollectionEntry<"docs">;

/** A docs page as navigation sees it. */
export interface DocLink {
  href: string;
  /** The sidebar and previous / next label: `label` from frontmatter, else the title. */
  label: string;
  title: string;
  description: string;
  group: DocGroup;
}

/** The pages of one sidebar group, in sidebar order. */
export interface DocGroupLinks {
  group: DocGroup;
  links: DocLink[];
}

/** The URL of a docs page. */
export function docHref(entry: DocEntry): string {
  return `/docs/${entry.id}`;
}

function toLink(entry: DocEntry): DocLink {
  return {
    href: docHref(entry),
    label: entry.data.label ?? entry.data.title,
    title: entry.data.title,
    description: entry.data.description,
    group: entry.data.group,
  };
}

function compareInGroup(group: DocGroup, a: DocEntry, b: DocEntry): number {
  // Component groups stay alphabetical whatever the pages declare, so parallel authors never
  // negotiate positions.
  if (!isComponentGroup(group)) {
    const byOrder = (a.data.order ?? Infinity) - (b.data.order ?? Infinity);
    if (byOrder !== 0 && !Number.isNaN(byOrder)) return byOrder;
  }
  return a.data.title.localeCompare(b.data.title, "en");
}

/** Every docs page, grouped and sorted the way the sidebar shows them. Empty groups are left out. */
export async function getDocGroups(): Promise<DocGroupLinks[]> {
  const entries = await getCollection("docs");
  return DOC_GROUPS.map((group) => ({
    group,
    links: entries
      .filter((entry) => entry.data.group === group)
      .sort((a, b) => compareInGroup(group, a, b))
      .map(toLink),
  })).filter(({ links }) => links.length > 0);
}

/** Every docs page in sidebar order: the order of previous / next and of search results. */
export async function getDocLinks(): Promise<DocLink[]> {
  return (await getDocGroups()).flatMap(({ links }) => links);
}

/** The component pages, grouped by the component groups, in sidebar order. */
export async function getComponentGroups(): Promise<DocGroupLinks[]> {
  return (await getDocGroups()).filter(({ group }) =>
    (COMPONENT_GROUPS as readonly DocGroup[]).includes(group),
  );
}

/** Normalizes a pathname for comparison with {@link DocLink.href}. */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/$/, "") || "/";
}

/** The pages before and after `pathname` in sidebar order. */
export async function getAdjacentDocs(
  pathname: string,
): Promise<{ prev?: DocLink; next?: DocLink }> {
  const links = await getDocLinks();
  const index = links.findIndex((link) => link.href === normalizePath(pathname));
  if (index < 0) return {};
  return { prev: links[index - 1], next: links[index + 1] };
}

/** The eyebrow above a page title: the group, prefixed with "Components" for component groups. */
export function groupEyebrow(group: DocGroup): string {
  return isComponentGroup(group) ? `Components · ${group}` : group;
}
