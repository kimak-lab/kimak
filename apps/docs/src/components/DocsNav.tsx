import type { MouseEventHandler, Ref } from "react";
import { isComponentGroup, type DocGroup } from "../lib/groups";

/** One sidebar group as the nav renders it. */
export interface DocsNavGroup {
  group: DocGroup;
  links: readonly { href: string; label: string }[];
}

interface DocsNavProps {
  groups: readonly DocsNavGroup[];
  /** The normalized path of the current page, marked `aria-current="page"`. */
  current: string;
  /** Prefixes the group heading ids, so the sidebar and the mobile sheet can both be on the page. */
  idPrefix: string;
  /** Called when a link is followed, such as to close the mobile sheet. */
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
  ref?: Ref<HTMLElement>;
}

const sectionTitle = "text-[0.7rem] font-[650] tracking-[0.08em] text-muted-foreground uppercase";
// Component groups sit under the "Components" section title, so they read as subheadings.
const groupTitle = "px-2.5 text-[0.78rem] font-[600] text-muted-foreground";
const linkClass =
  "block rounded-full px-2.5 py-[0.35rem] text-[0.9rem] text-muted-foreground hover:bg-[color-mix(in_oklab,var(--docs-article)_70%,var(--accent))] hover:text-foreground aria-[current=page]:bg-[color-mix(in_oklab,var(--docs-article)_70%,var(--accent))] aria-[current=page]:text-foreground";

/**
 * The docs page list, by group. Docs chrome: Kimak has no navigation-list component. The
 * desktop sidebar renders it on the server only; the mobile Sheet (MobileNav) renders it again.
 */
export function DocsNav({ groups, current, idPrefix, onNavigate, ref }: DocsNavProps) {
  return (
    <nav ref={ref} className="flex flex-col gap-[1.35rem]" aria-label="Docs">
      {groups.map(({ group, links }) => {
        const nested = isComponentGroup(group);
        const headingId = `${idPrefix}-${group.toLowerCase()}`;
        return (
          <div key={group} className={nested ? "-mt-2" : undefined}>
            <p
              id={headingId}
              className={`${nested ? groupTitle : sectionTitle} ${nested ? "mb-1" : "mb-[0.45rem]"}`}
            >
              {group}
            </p>
            <ul className="m-0 list-none p-0" aria-labelledby={headingId}>
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    className={linkClass}
                    href={link.href}
                    aria-current={current === link.href ? "page" : undefined}
                    onClick={onNavigate}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
