/**
 * The docs' machine-readable files, as pure functions of the route table:
 * which pages have a Markdown copy (`<path>.md`), and the bodies of
 * `sitemap.xml` and `robots.txt`. The routes in ../routes serve them.
 */

import { joinHref } from '@inkform/framework/routes';
import { absoluteUrl, markdownPath } from './head';
import { CHANGELOG_PATH, type Linker, type SiteRoute } from './routes';

/** A page's Markdown copy. `path` is below the docs base, without `.md`. */
export type MarkdownPage =
  | { kind: 'doc' | 'blog-post' | 'changelog-entry'; path: string }
  | { kind: 'api-operation'; path: string; operationId: string };

/**
 * Every Markdown copy, in route order: doc pages (`index` for the docs home),
 * API operations, blog posts, then one per changelog entry
 * (`changelog/<entry>`), whose page is a section of the changelog.
 */
export function markdownPages(routes: SiteRoute[], changelogSlugs: string[]): MarkdownPage[] {
  const pages: MarkdownPage[] = [];
  const seen = new Set<string>();
  const add = (page: MarkdownPage) => {
    if (seen.has(page.path)) return;
    seen.add(page.path);
    pages.push(page);
  };
  for (const route of routes) {
    if (route.kind === 'doc') add({ kind: 'doc', path: markdownPath(route.path) });
    else if (route.kind === 'api-operation') add({ kind: 'api-operation', path: route.path, operationId: route.operationId });
    else if (route.kind === 'blog-post') add({ kind: 'blog-post', path: route.path });
  }
  for (const slug of changelogSlugs) add({ kind: 'changelog-entry', path: `${CHANGELOG_PATH}/${slug}` });
  return pages;
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** `sitemap.xml`: every page's absolute URL on `site`, in route order. */
export function sitemapXml(routes: SiteRoute[], link: Linker, site: string): string {
  const urls = routes.map((route) => absoluteUrl(site, link(route.path)) as string);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `<url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

export interface RobotsInput {
  disallow: string[];
  /** The sitemap's absolute URL, or null when there is none. */
  sitemap: string | null;
}

/** `robots.txt`: everything allowed but `disallow`, and the sitemap. */
export function robotsTxt({ disallow, sitemap }: RobotsInput): string {
  const lines = ['User-agent: *', 'Allow: /', ...disallow.map((path) => `Disallow: ${path}`)];
  if (sitemap) lines.push('', `Sitemap: ${sitemap}`);
  return `${lines.join('\n')}\n`;
}

/** The sitemap's URL as readers reach it: on `site`, under `publicBase`. */
export function sitemapUrl(site: string, publicBase: string): string {
  return absoluteUrl(site, joinHref(publicBase, 'sitemap.xml')) as string;
}
