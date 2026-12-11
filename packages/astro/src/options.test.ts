import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { docsRoutePattern, needsReactJsx, normalizeBase, normalizeSite, resolveOptions, type HostConfig } from './options';

const host: HostConfig = { root: '/site', siteBase: '/', trailingSlash: 'ignore', csp: false };

describe('normalizeBase', () => {
  it('normalizes slashes', () => {
    expect(normalizeBase('/docs/')).toBe('/docs');
    expect(normalizeBase('docs')).toBe('/docs');
    expect(normalizeBase('//help//center/')).toBe('/help/center');
  });

  it('maps the root to an empty base', () => {
    expect(normalizeBase('/')).toBe('');
    expect(normalizeBase('')).toBe('');
  });

  it('rejects URLs, queries and dot segments', () => {
    expect(() => normalizeBase('https://x.dev/docs')).toThrow(/path like/);
    expect(() => normalizeBase('/docs?x=1')).toThrow(/path like/);
    expect(() => normalizeBase('/docs/../x')).toThrow(/"\." or "\.\."/);
  });
});

describe('resolveOptions', () => {
  it('defaults to /docs, ./content, galley, search on, mermaid and credits off', () => {
    const r = resolveOptions({}, host);
    expect(r).toMatchObject({
      base: '/docs',
      siteBase: '',
      publicBase: '/docs',
      contentRoot: path.resolve('/site', 'content'),
      theme: 'galley',
      customCss: [],
      search: true,
      mermaid: false,
      llmsTxt: true,
      credits: false,
      csp: false,
      cspAlgorithm: 'SHA-256',
    });
  });

  it("puts Astro's own base in front of the public base", () => {
    expect(resolveOptions({ base: '/docs' }, { ...host, siteBase: '/app/' }).publicBase).toBe('/app/docs');
  });

  it('takes publicBase as given, for a host that rewrites another URL onto the docs', () => {
    const r = resolveOptions({ base: '/docs', publicBase: '/' }, host);
    expect(r.base).toBe('/docs');
    expect(r.publicBase).toBe('');
  });

  it('resolves content, theme and custom CSS paths against the project root', () => {
    const r = resolveOptions({ contentRoot: 'docs-content', theme: './src/docs-theme.css', customCss: ['fonts.css'] }, host);
    expect(r.contentRoot).toBe(path.resolve('/site', 'docs-content'));
    expect(r.theme).toBe(path.resolve('/site', 'src/docs-theme.css'));
    expect(r.customCss).toEqual([path.resolve('/site', 'fonts.css')]);
  });

  it('resolves the components module against the project root, and has none by default', () => {
    expect(resolveOptions({}, host).components).toBeNull();
    expect(resolveOptions({ components: './src/mdx-components.tsx' }, host).components).toBe(path.resolve('/site', 'src/mdx-components.tsx'));
  });

  it('shows the credit only when asked', () => {
    expect(resolveOptions({ credits: true }, host).credits).toBe(true);
  });

  it('keeps built-in theme names', () => {
    expect(resolveOptions({ theme: 'plain' }, host).theme).toBe('plain');
  });

  it('serves docs by default', () => {
    expect(resolveOptions({}, host).docs).toBe(true);
  });

  it('turns off search and llms.txt without docs, and leaves the site\'s own design alone', () => {
    expect(resolveOptions({ docs: false }, host)).toMatchObject({ docs: false, search: false, llmsTxt: false, theme: 'plain' });
    expect(resolveOptions({ docs: false, theme: 'galley' }, host).theme).toBe('galley');
  });

  it('refuses search or llms.txt asked for without docs', () => {
    expect(() => resolveOptions({ docs: false, search: true }, host)).toThrow(/`search` needs docs pages/);
    expect(() => resolveOptions({ docs: false, llmsTxt: true }, host)).toThrow(/`llmsTxt` needs docs pages/);
    expect(resolveOptions({ docs: false, search: false, llmsTxt: false }, host).docs).toBe(false);
  });

  it('carries the CSP settings through', () => {
    expect(resolveOptions({}, { ...host, csp: true, cspAlgorithm: 'SHA-384' })).toMatchObject({ csp: true, cspAlgorithm: 'SHA-384' });
  });

  it('turns on page actions, .md copies and code copy buttons by default; sitemap and robots.txt off', () => {
    expect(resolveOptions({}, host)).toMatchObject({
      site: null,
      titleTemplate: null,
      head: null,
      pageActions: { mcpUrl: null, mcpName: null },
      markdown: true,
      codeCopy: true,
      sitemap: false,
      robotsTxt: null,
    });
  });
});

describe('site', () => {
  it('takes an origin, without its trailing slash', () => {
    expect(resolveOptions({ site: 'https://docs.example.com/' }, host).site).toBe('https://docs.example.com');
    expect(normalizeSite('http://localhost:4321')).toBe('http://localhost:4321');
  });

  it('refuses a path, a query or something that isn’t an http(s) URL', () => {
    expect(() => normalizeSite('https://example.com/docs')).toThrow(/`publicBase`/);
    expect(() => normalizeSite('https://example.com/?a=1')).toThrow(/origin/);
    expect(() => normalizeSite('docs.example.com')).toThrow(/absolute URL/);
    expect(() => normalizeSite('ftp://example.com')).toThrow(/http\(s\)/);
  });

  it("defaults to the origin of Astro's site when the links are Astro's own", () => {
    expect(resolveOptions({}, { ...host, site: 'https://www.example.com/app/' }).site).toBe('https://www.example.com');
  });

  it("doesn't guess it when publicBase maps the docs somewhere else", () => {
    expect(resolveOptions({ publicBase: '' }, { ...host, site: 'https://www.example.com' }).site).toBeNull();
    expect(resolveOptions({ publicBase: '', site: 'https://docs.example.com' }, { ...host, site: 'https://www.example.com' }).site).toBe(
      'https://docs.example.com',
    );
  });
});

describe('titleTemplate and head', () => {
  it('needs %s in the template', () => {
    expect(resolveOptions({ titleTemplate: '%s | Docs' }, host).titleTemplate).toBe('%s | Docs');
    expect(() => resolveOptions({ titleTemplate: 'Docs' }, host)).toThrow(/needs "%s"/);
  });

  it('resolves the head component against the project root, and only takes .astro files', () => {
    expect(resolveOptions({ head: './src/DocsHead.astro' }, host).head).toBe(path.resolve('/site', 'src/DocsHead.astro'));
    expect(() => resolveOptions({ head: './src/head.tsx' }, host)).toThrow(/Astro component/);
  });
});

describe('pageActions', () => {
  it('takes an MCP server, absolute or from the site root', () => {
    expect(resolveOptions({ pageActions: { mcpUrl: 'https://docs.example.com/api/mcp', mcpName: 'Example' } }, host).pageActions).toEqual({
      mcpUrl: 'https://docs.example.com/api/mcp',
      mcpName: 'Example',
    });
    expect(resolveOptions({ pageActions: { mcpUrl: '/api/mcp' } }, host).pageActions?.mcpUrl).toBe('/api/mcp');
    expect(() => resolveOptions({ pageActions: { mcpUrl: 'api/mcp' } }, host)).toThrow(/mcpUrl/);
  });

  it('turns off', () => {
    expect(resolveOptions({ pageActions: false }, host).pageActions).toBeNull();
  });
});

describe('sitemap and robots.txt', () => {
  const site = 'https://docs.example.com';

  it('need site for the sitemap', () => {
    expect(() => resolveOptions({ sitemap: true }, host)).toThrow(/needs `site`/);
    expect(resolveOptions({ sitemap: true, site }, host).sitemap).toBe(true);
  });

  it('take disallowed paths for robots.txt', () => {
    expect(resolveOptions({ robotsTxt: true }, host).robotsTxt).toEqual({ disallow: [] });
    expect(resolveOptions({ robotsTxt: { disallow: ['/api/'] } }, host).robotsTxt).toEqual({ disallow: ['/api/'] });
    expect(() => resolveOptions({ robotsTxt: { disallow: ['api/'] } }, host)).toThrow(/start with "\/"/);
  });

  it('are refused, like the other docs routes, without docs', () => {
    for (const key of ['pageActions', 'markdown', 'sitemap', 'robotsTxt'] as const) {
      expect(() => resolveOptions({ docs: false, [key]: true }, host)).toThrow(new RegExp(`\`${key}\` needs docs pages`));
    }
    expect(resolveOptions({ docs: false }, host)).toMatchObject({ pageActions: null, markdown: false, sitemap: false, robotsTxt: null });
  });
});

describe('docsRoutePattern', () => {
  it('is a rest route under the base', () => {
    expect(docsRoutePattern('/docs')).toBe('/docs/[...slug]');
    expect(docsRoutePattern('')).toBe('/[...slug]');
  });
});

describe('needsReactJsx', () => {
  const tsx = '/site/src/mdx-components.tsx';

  it('compiles JSX for a .jsx/.tsx components module when nothing else in the site does', () => {
    expect(needsReactJsx(tsx, [{ name: '@inkform/astro' }], undefined)).toBe(true);
    expect(needsReactJsx('/site/src/c.jsx', [], undefined)).toBe(true);
  });

  it('leaves it alone without a JSX module, beside a UI integration, or when the site sets it', () => {
    expect(needsReactJsx(null, [], undefined)).toBe(false);
    expect(needsReactJsx('/site/src/c.ts', [], undefined)).toBe(false);
    expect(needsReactJsx(tsx, [{ name: '@astrojs/react' }], undefined)).toBe(false);
    expect(needsReactJsx(tsx, [{ name: '@astrojs/preact' }], undefined)).toBe(false);
    expect(needsReactJsx(tsx, [], 'preserve')).toBe(false);
  });
});
