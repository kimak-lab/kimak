import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { DOC_GROUPS, unknownGroupMessage } from "./lib/groups";

/**
 * Docs pages in src/content/docs. The sidebar, previous / next, search, and `/llms.txt` are
 * built from this frontmatter, so adding a page needs no edit anywhere else.
 */
const docs = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/docs" }),
  schema: z.object({
    /** The page heading and the default sidebar label. */
    title: z.string(),
    /** One sentence shown under the heading, in search, and in the components index. */
    description: z.string(),
    /** The sidebar group, from src/lib/groups.ts. */
    group: z.enum(DOC_GROUPS, { error: (issue) => unknownGroupMessage(issue.input) }),
    /**
     * Position inside `Start` and `Guides`. Component groups are alphabetical and ignore it.
     */
    order: z.number().optional(),
    /** A shorter sidebar label, when the title is too long or repeats the group name. */
    label: z.string().optional(),
  }),
});

export const collections = { docs };
