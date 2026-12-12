import type { APIRoute } from "astro";
import { getDocGroups } from "../lib/docs";
import { isComponentGroup } from "../lib/groups";

/**
 * `/llms.txt` (https://llmstxt.org): a short summary of Kimak and a link to every docs page, in
 * sidebar order, generated from the docs collection. Links are absolute when `site` is set in
 * astro.config.ts, and root-relative otherwise.
 */
export const GET: APIRoute = async ({ site }) => {
  const url = (href: string) => (site ? new URL(href, site).href : href);
  const groups = await getDocGroups();

  const lines = [
    "# Kimak",
    "",
    "> Headless UI components for React, Vue, and Svelte. Each component handles keyboard, focus, and ARIA; look comes from data attributes (`data-scope`, `data-slot`, `data-state`) styled by the optional Tailwind CSS v4 plugin `@kimak/tailwind` or your own CSS.",
    "",
    "- Packages: `@kimak/ui-react`, `@kimak/ui-vue`, `@kimak/ui-svelte` (product components); `@kimak/headless-*` (parts); `@kimak/tailwind` (look); `@kimak/spec` (contracts); `@kimak/core` (state machines).",
    "- Every part is a named export (`PopoverTrigger`, `PopoverContent`). Use the named exports; they also work in React Server Components.",
    "- Look props such as `variant` and `size` only write data attributes. They are not behavior.",
  ];

  for (const { group, links } of groups) {
    lines.push("", `## ${isComponentGroup(group) ? `Components: ${group}` : group}`, "");
    for (const link of links) {
      lines.push(`- [${link.title}](${url(link.href)}): ${link.description}`);
    }
  }
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
