import { describe, expect, it } from 'vitest';
import { markdownPages, robotsTxt, sitemapUrl, sitemapXml } from './files';
import { createLinker, type SiteRoute } from './routes';

const page = (slug: string) => ({ title: slug, slug, file: `${slug || 'index'}.mdx`, tab: 'Guides' }) as never;
const routes: SiteRoute[] = [
  { kind: 'doc', path: '', page: page('') },
  { kind: 'doc', path: 'quickstart', page: page('quickstart') },
  { kind: 'api-index', path: 'api-reference' },
  { kind: 'api-operation', path: 'api-reference/operations/list-plants', operationId: 'list-plants' },
  { kind: 'blog-index', path: 'blog' },
  { kind: 'blog-post', path: 'blog/hello', slug: 'hello' },
  { kind: 'changelog', path: 'changelog' },
];

describe('markdownPages', () => {
  it('lists docs, operations, posts and changelog entries, once each', () => {
    expect(markdownPages(routes, ['v1-0-0', 'v0-9-0', 'v1-0-0'])).toEqual([
      { kind: 'doc', path: 'index' },
      { kind: 'doc', path: 'quickstart' },
      { kind: 'api-operation', path: 'api-reference/operations/list-plants', operationId: 'list-plants' },
      { kind: 'blog-post', path: 'blog/hello' },
      { kind: 'changelog-entry', path: 'changelog/v1-0-0' },
      { kind: 'changelog-entry', path: 'changelog/v0-9-0' },
    ]);
  });
});

describe('sitemapXml', () => {
  it('lists every page on the docs origin, as readers link it', () => {
    const xml = sitemapXml(routes.slice(0, 3), createLinker('', 'always'), 'https://docs.example.com');
    expect(xml).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '<url><loc>https://docs.example.com/</loc></url>',
        '<url><loc>https://docs.example.com/quickstart/</loc></url>',
        '<url><loc>https://docs.example.com/api-reference/</loc></url>',
        '</urlset>',
        '',
      ].join('\n'),
    );
  });
});

describe('robotsTxt', () => {
  it('allows everything but the given paths, and names the sitemap', () => {
    expect(robotsTxt({ disallow: ['/api/'], sitemap: sitemapUrl('https://docs.example.com', '') })).toBe(
      'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://docs.example.com/sitemap.xml\n',
    );
    expect(robotsTxt({ disallow: [], sitemap: null })).toBe('User-agent: *\nAllow: /\n');
    expect(sitemapUrl('https://example.com', '/docs')).toBe('https://example.com/docs/sitemap.xml');
  });
});
