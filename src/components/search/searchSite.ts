import navigation from '@site/src/data/navigation.json';

export type SearchResult = {
  title: string;
  section: string;
  description?: string;
  to?: string;
  href?: string;
};

type Link = { label: string; description?: string; to?: string; href?: string };

const pages: SearchResult[] = (() => {
  const seen = new Set<string>();
  const out: SearchResult[] = [];
  const add = (link: Link, section: string) => {
    const key = link.to ?? link.href ?? link.label;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    out.push({ title: link.label, section, description: link.description, to: link.to, href: link.href });
  };
  navigation.menus.forEach((menu) => menu.groups.forEach((group) => group.links.forEach((link) => add(link as Link, menu.label))));
  navigation.footer.forEach((group) => group.links.forEach((link) => add(link as Link, group.title)));
  return out;
})();

/**
 * Site search. Until the search API is available this only matches the pages
 * listed in the navigation; replace the body with a request to the API.
 */
export async function searchSite(query: string): Promise<SearchResult[]> {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return pages.slice(0, 8);
  }
  return pages.filter((page) => {
    const text = `${page.title} ${page.section} ${page.description ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export const FULL_TEXT_SEARCH_AVAILABLE = false;
