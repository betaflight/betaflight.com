// Indexes the rendered site, not the markdown, so section URLs and anchors match the built pages.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';

const [buildDir = 'build', outFile = 'search-index.json'] = process.argv.slice(2);
const MAX_TEXT = 100_000;
const MAX_HEADING = 200;
const MAX_DESCRIPTION = 300;
const SECTION_HEADINGS = new Set(['h2', 'h3']);
const BLOCKS = new Set(['p', 'li', 'ul', 'ol', 'div', 'pre', 'table', 'tr', 'td', 'th', 'blockquote', 'br', 'h4', 'h5', 'h6', 'dt', 'dd', 'details', 'summary', 'figure', 'figcaption', 'hr']);
const SKIPPED_BLOG = /^blog\/(page|tags|archive|authors)(\/|\.html$)/;

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* htmlFiles(full);
    } else if (entry.name.endsWith('.html')) {
      yield full;
    }
  }
}

function pageUrl(relative) {
  const segments = relative.replace(/\.html$/, '').split(path.sep);
  if (segments.at(-1) === 'index') {
    segments.pop();
  }
  return `/${segments.map(encodeURIComponent).join('/')}`;
}

const clean = (text) => text.replace(/\s+/g, ' ').trim();
const truncate = (text, max) => {
  const value = clean(text);
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
};
const heading = (text) => truncate(text, MAX_HEADING);

function sectionsOf($, container) {
  container.find('svg, script, style, button, a.hash-link, header, h1, [class*="admonitionHeading"]').remove();

  const sections = [];
  let current = { heading: '', anchor: '', parts: [] };
  const flush = () => sections.push({ ...current, text: clean(current.parts.join('')).slice(0, MAX_TEXT) });

  const walk = (node) => {
    if (node.type === 'text') {
      current.parts.push(node.data);
      return;
    }
    if (node.type !== 'tag') {
      return;
    }
    if (SECTION_HEADINGS.has(node.name) && node.attribs.id) {
      flush();
      current = { heading: heading($(node).text()), anchor: node.attribs.id, parts: [] };
      return;
    }
    if (BLOCKS.has(node.name)) {
      current.parts.push(' ');
    }
    for (const child of node.children) {
      walk(child);
    }
    if (BLOCKS.has(node.name)) {
      current.parts.push(' ');
    }
  };

  for (const child of container.get(0).children) {
    walk(child);
  }
  flush();
  return sections;
}

const entries = [];
for (const root of ['docs', 'blog']) {
  const rootDir = path.join(buildDir, root);
  for await (const file of htmlFiles(rootDir)) {
    const relative = path.relative(buildDir, file);
    if (root === 'blog' && (relative === path.join('blog', 'index.html') || SKIPPED_BLOG.test(relative.split(path.sep).join('/')))) {
      continue;
    }

    const $ = load(await readFile(file, 'utf8'));
    const container = $('.theme-doc-markdown').first().length ? $('.theme-doc-markdown').first() : $('[itemprop="articleBody"]').first();
    if (!container.length) {
      continue;
    }

    const title = heading(container.find('h1').first().text()) || heading($('meta[property="og:title"]').attr('content') ?? '').replace(/ \| Betaflight$/, '');
    if (!title) {
      continue;
    }
    const description = truncate($('meta[name="description"]').attr('content') ?? '', MAX_DESCRIPTION) || undefined;
    const url = pageUrl(relative);

    for (const section of sectionsOf($, container)) {
      if (!section.anchor && !section.text && !description) {
        continue;
      }
      entries.push({
        title,
        section: section.heading,
        url: section.anchor ? `${url}#${encodeURIComponent(section.anchor)}` : url,
        description: section.anchor ? undefined : description,
        text: section.text,
      });
    }
  }
}

const index = {
  version: 1,
  generated: new Date().toISOString(),
  commit: process.env.GITHUB_SHA ?? null,
  sections: entries,
};
await writeFile(outFile, JSON.stringify(index));
console.log(`${entries.length} sections written to ${outFile}`);
