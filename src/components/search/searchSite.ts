import navigation from '@site/src/data/navigation.json';

export type SearchResult = {
  /** Main line: the heading that matched, or the page title for a page-level hit. */
  title: string;
  /** Second line: the page or menu the result belongs to. */
  context: string;
  description?: string;
  to?: string;
  href?: string;
};

export type SearchResponse = {
  results: SearchResult[];
  /** True when the results came from the site index rather than the full-text search API. */
  fallback: boolean;
};

type ApiHit = { title: string; section: string; url: string; description?: string };
type Link = { label: string; description?: string; to?: string; href?: string };

const pages: SearchResult[] = (() => {
  const seen = new Set<string>();
  const out: SearchResult[] = [];
  const add = (link: Link, context: string) => {
    const key = link.to ?? link.href ?? link.label;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    out.push({ title: link.label, context, description: link.description, to: link.to, href: link.href });
  };
  navigation.menus.forEach((menu) => menu.groups.forEach((group) => group.links.forEach((link) => add(link as Link, menu.label))));
  navigation.footer.forEach((group) => group.links.forEach((link) => add(link as Link, group.title)));
  return out;
})();

function matchPages(query: string): SearchResult[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return pages.filter((page) => {
    const text = `${page.title} ${page.context} ${page.description ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

function isHit(value: unknown): value is ApiHit {
  const hit = value as ApiHit;
  return Boolean(hit) && typeof hit.title === 'string' && typeof hit.section === 'string' && typeof hit.url === 'string' && hit.url.startsWith('/');
}

/** Pages listed in the navigation, shown before anything is typed. */
export function suggestedPages(): SearchResult[] {
  return pages.slice(0, 8);
}

/**
 * Full-text search through the Betaflight search API. If the API cannot be
 * reached, it falls back to matching the pages listed in the navigation.
 */
export async function searchSite(apiUrl: string, query: string, signal?: AbortSignal): Promise<SearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { results: suggestedPages(), fallback: false };
  }
  try {
    const response = await fetch(`${apiUrl}/search?q=${encodeURIComponent(query.slice(0, 200))}&limit=20`, { signal });
    if (!response.ok) {
      throw new Error(String(response.status));
    }
    const hits: unknown = await response.json();
    if (!Array.isArray(hits)) {
      throw new TypeError('unexpected response');
    }
    return {
      results: hits.filter(isHit).map((hit) => ({
        title: hit.section || hit.title,
        context: hit.section ? hit.title : 'Page',
        description: hit.description,
        to: hit.url,
      })),
      fallback: false,
    };
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      throw error;
    }
    return { results: matchPages(trimmed), fallback: true };
  }
}
