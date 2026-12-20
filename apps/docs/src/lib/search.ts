/** Shape of `/search.json`, the static docs index used by the search dialog. */

export interface SearchHeading {
  text: string;
  slug: string;
}

export interface SearchEntry {
  href: string;
  title: string;
  section: string;
  description: string;
  headings: SearchHeading[];
}

/** One result of {@link searchDocs}: a page or a heading of a page. */
export interface SearchHit {
  href: string;
  title: string;
  /** The line under the title: the section, the description, or the page of a heading. */
  context: string;
  score: number;
}

/** The most results the search dialog lists. */
const MAX_HITS = 12;

let index: Promise<SearchEntry[]> | null = null;

/** Fetches `/search.json` once; a failed fetch is retried on the next call. */
export function loadSearchIndex(): Promise<SearchEntry[]> {
  index ??= fetch("/search.json")
    .then((response) => {
      if (!response.ok) throw new Error(`search index: ${response.status}`);
      return response.json() as Promise<SearchEntry[]>;
    })
    .catch((error: unknown) => {
      index = null;
      throw error;
    });
  return index;
}

function includesAll(haystack: string, terms: readonly string[]) {
  return terms.every((term) => haystack.includes(term));
}

/**
 * Matches every term of `query` against the pages and their headings. An empty query lists every
 * page in nav order. Titles rank above headings, headings above descriptions.
 */
export function searchDocs(entries: readonly SearchEntry[], query: string): SearchHit[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return entries.map((entry) => ({
      href: entry.href,
      title: entry.title,
      context: entry.section,
      score: 0,
    }));
  }

  const hits: SearchHit[] = [];
  for (const entry of entries) {
    const title = entry.title.toLowerCase();
    if (includesAll(title, terms)) {
      hits.push({
        href: entry.href,
        title: entry.title,
        context: entry.section,
        score: title.startsWith(terms[0] ?? "") ? 4 : 3,
      });
    } else if (includesAll(`${title} ${entry.section} ${entry.description}`.toLowerCase(), terms)) {
      hits.push({ href: entry.href, title: entry.title, context: entry.description, score: 1 });
    }

    for (const heading of entry.headings) {
      if (!includesAll(`${heading.text} ${entry.title}`.toLowerCase(), terms)) continue;
      hits.push({
        href: `${entry.href}#${heading.slug}`,
        title: heading.text,
        context: entry.title,
        score: includesAll(heading.text.toLowerCase(), terms) ? 2 : 0.5,
      });
    }
  }
  // Array#sort is stable, so equal scores keep nav order.
  return hits.sort((a, b) => b.score - a.score).slice(0, MAX_HITS);
}
