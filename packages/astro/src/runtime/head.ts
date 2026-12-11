/**
 * What a docs page says about itself in `<head>`: its `<title>`, a plain-text
 * description, its absolute URL and the URL of its Markdown copy. Pure, so
 * every rule is unit-tested; Layout.astro gathers the inputs and hands the
 * result to the head component (Inkform's ../components/Head.astro or the
 * site's own, from the `head` option).
 */

import type { Linker, RouteKind } from './routes';

/** The API operation an operation page shows. */
export interface HeadOperation {
  operationId: string;
  /** Lower case, as in the spec: `get`, `post`. */
  method: string;
  /** The operation's path in the spec, e.g. `/plants/{id}`. */
  path: string;
  summary: string | null;
}

/** Everything a head component gets as props. */
export interface HeadProps {
  /** The page's own title: a doc's docs.json title, an operation's summary, a tab label. */
  title: string;
  /** The `<title>`: `title` through `titleTemplate`. */
  documentTitle: string;
  /** One line of plain text (Markdown removed), or null. */
  description: string | null;
  /** What the page is: `doc`, `api-index`, `api-operation`, `blog-index`, `blog-post` or `changelog`. */
  kind: RouteKind;
  /** The page's path below the docs base: `''` for the docs home, `quickstart`, `api-reference/operations/list-plants`. */
  path: string;
  /** The page's link as readers follow it (`/docs/quickstart`), from `publicBase`. */
  href: string;
  /** The page's absolute URL on `site`, or null when `site` isn't known. */
  canonical: string | null;
  /** The page's Markdown copy (absolute on `site`, else as a link), or null when it has none. */
  markdownUrl: string | null;
  /** The operation on an `api-operation` page; null on every other page. */
  operation: HeadOperation | null;
  /** docs.json `name`. */
  siteName: string;
  /** The docs' origin (`site`), or null. */
  site: string | null;
  /** docs.json `favicon` as the browser requests it, or null. */
  favicon: string | null;
}

/** The `<title>` for a page: `%s` in `template` (default `'%s · <name>'`) becomes the title; the name alone when the title is empty or is the name. */
export function documentTitle(title: string, name: string, template: string | null): string {
  if (!title || title === name) return name;
  return (template ?? `%s · ${name}`).split('%s').join(title);
}

/**
 * The first paragraph of a Markdown text, as plain text on one line: links
 * keep their words, emphasis, code ticks, headings markers and HTML tags go.
 * For `<meta name="description">` from an OpenAPI description, which is
 * CommonMark. Null when nothing is left.
 */
export function plainDescription(markdown: string | null | undefined): string | null {
  if (!markdown) return null;
  const paragraph =
    markdown
      .replace(/\r\n?/g, '\n')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !/^(```|~~~|<!--|\|)/.test(p)) ?? '';
  // Code spans first, so an `*` or `_` inside one is kept.
  const spans: string[] = [];
  const text = paragraph
    .replace(/`+([^`]+)`+/g, (_, code: string) => `\u0000${spans.push(code.trim()) - 1}\u0000`)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // images: alt text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links: their words
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1') // reference links
    .replace(/<[^>]+>/g, '') // HTML tags
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/gm, '') // block markers
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(?<!\w)__(.+?)__(?!\w)/g, '$1')
    .replace(/\*(?=\S)(.+?)(?<=\S)\*/g, '$1')
    .replace(/(?<!\w)_(?=\S)(.+?)(?<=\S)_(?!\w)/g, '$1') // not snake_case words
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!>])/g, '$1')
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => spans[Number(i)] ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  return text || null;
}

/** `link(path)` on the docs' origin, or null without one. */
export function absoluteUrl(site: string | null, href: string): string | null {
  if (!site) return null;
  return new URL(href, `${site}/`).href;
}

/** Route kinds whose pages have a `.md` copy (see ../routes/markdown.ts). */
export const MARKDOWN_KINDS: ReadonlySet<RouteKind> = new Set(['doc', 'api-operation', 'blog-post']);

/**
 * The path of a page's Markdown copy below the docs base, without `.md`:
 * `index` for the docs home, the page's own path otherwise.
 */
export function markdownPath(path: string): string {
  return path === '' ? 'index' : path;
}

/**
 * The Markdown copy's link as readers follow it: the page's link with `.md`
 * in place of a trailing slash (`/docs/quickstart/` → `/docs/quickstart.md`),
 * and `/index.md` under the docs home (`/docs/` → `/docs/index.md`).
 */
export function markdownHref(link: Linker, path: string): string {
  const href = link(path).replace(/\/+$/, '');
  return path === '' ? `${href}/index.md` : `${href}.md`;
}

export interface HeadInput {
  title: string;
  description: string | null;
  kind: RouteKind;
  path: string;
  operation?: HeadOperation | null;
  siteName: string;
  site: string | null;
  titleTemplate: string | null;
  /** Whether the `markdown` option serves `.md` copies. */
  markdown: boolean;
  favicon: string | null;
  link: Linker;
}

export function headProps(input: HeadInput): HeadProps {
  const href = input.link(input.path);
  const markdownLink = input.markdown && MARKDOWN_KINDS.has(input.kind) ? markdownHref(input.link, input.path) : null;
  return {
    title: input.title,
    documentTitle: documentTitle(input.title, input.siteName, input.titleTemplate),
    description: input.description?.trim() || null,
    kind: input.kind,
    path: input.path,
    href,
    canonical: absoluteUrl(input.site, href),
    markdownUrl: markdownLink ? (absoluteUrl(input.site, markdownLink) ?? markdownLink) : null,
    operation: input.operation ?? null,
    siteName: input.siteName,
    site: input.site,
    favicon: input.favicon,
  };
}
