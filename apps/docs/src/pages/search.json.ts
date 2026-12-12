import type { APIRoute } from "astro";
import { getCollection, render } from "astro:content";
import { docHref, getDocLinks, groupEyebrow } from "../lib/docs";
import type { SearchEntry } from "../lib/search";

/** Static docs index, built from the content collection. Fetched lazily by the search dialog. */
export const GET: APIRoute = async () => {
  const order = (await getDocLinks()).map((link) => link.href);
  const docs = await getCollection("docs");
  const entries: SearchEntry[] = await Promise.all(
    docs.map(async (entry) => {
      const { headings } = await render(entry);
      return {
        href: docHref(entry),
        title: entry.data.title,
        section: groupEyebrow(entry.data.group),
        description: entry.data.description,
        headings: headings
          .filter((heading) => heading.depth === 2 || heading.depth === 3)
          .map((heading) => ({ text: heading.text, slug: heading.slug })),
      };
    }),
  );
  // Sidebar order, so equal search scores list pages the way the sidebar does.
  entries.sort((a, b) => order.indexOf(a.href) - order.indexOf(b.href));
  return new Response(JSON.stringify(entries), {
    headers: { "Content-Type": "application/json" },
  });
};
