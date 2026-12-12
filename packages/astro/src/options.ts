/**
 * Integration options and how they resolve against the host's Astro config.
 * Pure (paths in, plain data out) so it's unit-tested without Astro, and the
 * resolved shape is what the routes read at build time through the
 * `virtual:@inkform/astro/config` module.
 */

import path from 'node:path';

export interface InkformOptions {
  /**
   * Serve docs pages. Default `true`: the integration reads
   * `docs/docs.json` and adds the docs, API Reference, blog, changelog and
   * llms.txt routes under `base`.
   *
   * `false` is for a site that only wants Inkform's blog (or MDX rendering)
   * inside its own pages: no docs.json is needed and no routes are added.
   * The site lists and renders posts with `@inkform/astro/blog` and
   * `@inkform/astro/components/Content.astro`. `search` and `llmsTxt` are
   * off, and `theme` defaults to `'plain'`, so the site's own design isn't
   * repainted.
   */
  docs?: boolean;
  /**
   * Where the docs are mounted in this Astro site. Every route the
   * integration adds lives under it; nothing is added at `/` unless you set
   * `base: '/'`. Default `'/docs'`.
   */
  base?: string;
  /**
   * The path prefix readers see in links, when something in front of the
   * site serves the docs from a different place than `base`. Example: a
   * `docs.example.com` host mapped onto `/docs` uses `publicBase: ''`, so
   * links read `/quickstart` instead of `/docs/quickstart`. Defaults to
   * `base` (after Astro's own `base`, if you set one).
   */
  publicBase?: string;
  /**
   * The content folder: `docs/docs.json` and the MDX pages, plus optional
   * `blog/` and `changelog/` folders. Relative to the project root.
   * Default `'./content'`.
   */
  contentRoot?: string;
  /**
   * `'galley'` (default) for Inkform's warm paper-and-ink tokens, `'plain'`
   * for the framework's neutral defaults, or a path (relative to the project
   * root) to your own CSS file of `--fw-*` token overrides.
   */
  theme?: 'galley' | 'plain' | (string & {});
  /** More CSS files to load after the theme, on docs pages and with the `Content` component. Relative to the project root. */
  customCss?: string[];
  /**
   * A module of your own MDX components, relative to the project root, e.g.
   * `'./src/mdx-components.tsx'`. Every export whose name starts with a
   * capital letter can be used in any MDX page without an import, next to
   * the kit's components; a name the kit also has replaces the kit's. They
   * are React components, rendered to HTML at build time.
   */
  components?: string;
  /** Build a Pagefind search index after `astro build`. Default `true`. */
  search?: boolean;
  /**
   * Draw ```mermaid fences as diagrams in the browser. Needs the `mermaid`
   * package installed in your site. Default `false`: fences show their source.
   */
  mermaid?: boolean;
  /** Serve `<base>/llms.txt` and `<base>/llms-full.txt`. Default `true`. */
  llmsTxt?: boolean;
  /**
   * Show a small "Built with Inkform" link, to the Inkform repository, at the
   * foot of every docs page. Default `false`.
   */
  credits?: boolean;
  /**
   * The origin readers reach the docs at, e.g. `'https://docs.example.com'`.
   * Every absolute docs URL is built from it and the page's link: canonical
   * links, `og:url`, the page actions' prompts, the links in `llms.txt`, the
   * sitemap. Set it when the docs are served from another host than Astro's
   * `site` (with `publicBase`). Defaults to the origin of Astro's `site` when
   * `publicBase` is left at its default; without either, pages print no
   * canonical link and `llms.txt` links are root-relative.
   */
  site?: string;
  /**
   * The `<title>` of a docs page, with `%s` where the page's own title goes.
   * Default `'%s · <docs.json name>'`. A page whose title is the site name
   * (or empty) gets the name alone.
   */
  titleTemplate?: string;
  /**
   * An Astro component, relative to the project root, that renders the docs
   * pages' metadata in `<head>` in place of Inkform's: title, description,
   * canonical link, Open Graph tags, favicon. It gets the page's details as
   * props (`HeadProps` from `@inkform/astro`). Render
   * `@inkform/astro/components/Head.astro` with the same props in it to keep
   * Inkform's tags and add your own, or a `<script>` that should run on docs
   * pages only.
   */
  head?: string;
  /**
   * "Copy Markdown" and an "Open" menu under each docs page's title: view the
   * page's `.md` copy, ask ChatGPT, Claude, Google, Perplexity or Grok about
   * the page, or copy a command for Claude Code, Codex, OpenCode or
   * Antigravity. Default `true`. Pass `{ mcpUrl }` to add "Open in Cursor"
   * and "Open in VS Code", which install the docs' MCP server.
   */
  pageActions?: boolean | PageActionsOptions;
  /**
   * Serve every page as Markdown at its URL plus `.md`: `<base>/index.md`
   * for the docs home, `<base>/quickstart.md`, API operations, blog posts and
   * changelog entries. Pages link their copy with
   * `<link rel="alternate" type="text/markdown">`. Default `true`.
   */
  markdown?: boolean;
  /** A Copy button on every code block in the docs pages' content. Default `true`. */
  codeCopy?: boolean;
  /** Serve `<base>/sitemap.xml`, every docs URL on `site`. Needs `site`. Default `false`. */
  sitemap?: boolean;
  /**
   * Serve `<base>/robots.txt`: everything allowed but `disallow`'s paths, and
   * the sitemap's URL when `sitemap` is on. For docs served at the root of
   * their own host (`publicBase: ''`). Default `false`.
   */
  robotsTxt?: boolean | { disallow?: string[] };
}

export interface PageActionsOptions {
  /**
   * The docs' MCP server, absolute or from the site root
   * (`'https://docs.example.com/api/mcp'`, `'/api/mcp'`). Adds "Open in
   * Cursor" and "Open in VS Code" to the Open menu. The integration serves no
   * MCP server itself.
   */
  mcpUrl?: string;
  /** The name editors install the MCP server under. Defaults to docs.json's `name`. */
  mcpName?: string;
}

/** Facts about the host's Astro config that the options resolve against. */
export interface HostConfig {
  /** Absolute path of the Astro project root. */
  root: string;
  /** Astro's own `base` option. */
  siteBase: string;
  trailingSlash: 'always' | 'never' | 'ignore';
  /** Whether `security.csp` is on, so pages register hashes for their inline script and style. */
  csp: boolean;
  /** `security.csp.algorithm`. Default `'SHA-256'`. */
  cspAlgorithm?: CspAlgorithm;
  /** Astro's own `site`, if set. */
  site?: string;
}

export type CspAlgorithm = 'SHA-256' | 'SHA-384' | 'SHA-512';

/** Built-in themes ship with the package; anything else is a path. */
export const BUILT_IN_THEMES = ['galley', 'plain'] as const;

export interface ResolvedOptions {
  /** Route mount point, normalized: `''` for the site root, else `/docs` style (no trailing slash). */
  base: string;
  /** Astro's own `base`, normalized the same way. Root-relative asset paths (logo, images) are served under it. */
  siteBase: string;
  /** Link prefix readers see, normalized the same way. */
  publicBase: string;
  /** Absolute path of the content folder. */
  contentRoot: string;
  /** Whether docs pages (and every injected route) are served. */
  docs: boolean;
  /** `'galley'`, `'plain'`, or an absolute path to a CSS file. */
  theme: string;
  /** Absolute paths. */
  customCss: string[];
  /** Absolute path of the site's MDX components module, or null. */
  components: string | null;
  search: boolean;
  mermaid: boolean;
  llmsTxt: boolean;
  credits: boolean;
  trailingSlash: HostConfig['trailingSlash'];
  csp: boolean;
  cspAlgorithm: CspAlgorithm;
  /** The docs' origin (`https://docs.example.com`, no trailing slash), or null when it isn't known. */
  site: string | null;
  /** `<title>` template with `%s`, or null for `'%s · <name>'`. */
  titleTemplate: string | null;
  /** Absolute path of the site's head component, or null for Inkform's. */
  head: string | null;
  /** Page actions, or null when they're off. */
  pageActions: { mcpUrl: string | null; mcpName: string | null } | null;
  markdown: boolean;
  codeCopy: boolean;
  sitemap: boolean;
  /** `robots.txt`, or null when it isn't served. */
  robotsTxt: { disallow: string[] } | null;
}

export class InkformOptionsError extends Error {
  override name = 'InkformOptionsError';
}

/**
 * `'/docs/'`, `'docs'` and `'/docs'` → `'/docs'`; `'/'` and `''` → `''`.
 * Rejects anything that isn't a plain path (no protocol, query or hash).
 */
export function normalizeBase(value: string, label = 'base'): string {
  const trimmed = value.trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || /[?#\s]/.test(trimmed)) {
    throw new InkformOptionsError(`\`${label}\` must be a path like "/docs", got "${value}".`);
  }
  const parts = trimmed.split('/').filter(Boolean);
  if (parts.some((p) => p === '.' || p === '..')) {
    throw new InkformOptionsError(`\`${label}\` can't contain "." or ".." segments, got "${value}".`);
  }
  return parts.length ? `/${parts.join('/')}` : '';
}

/**
 * `https://docs.example.com/` → `https://docs.example.com`. The docs' origin
 * only: a path prefix readers see belongs in `publicBase`.
 */
export function normalizeSite(value: string, label = 'site'): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new InkformOptionsError(`\`${label}\` must be an absolute URL like "https://docs.example.com", got "${value}".`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new InkformOptionsError(`\`${label}\` must be an http(s) URL, got "${value}".`);
  }
  if (url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new InkformOptionsError(
      `\`${label}\` is the origin readers reach the docs at, like "https://docs.example.com", got "${value}". ` +
        'Put the path they see in `publicBase`.',
    );
  }
  return url.origin;
}

function resolveSite(options: InkformOptions, host: HostConfig): string | null {
  if (options.site !== undefined) return normalizeSite(options.site);
  // Astro's `site` names the docs' host only when the links are the ones
  // Astro serves them at; a custom publicBase means something else maps them.
  if (options.publicBase !== undefined || !host.site) return null;
  try {
    return new URL(host.site).origin;
  } catch {
    return null;
  }
}

function resolveMcpUrl(value: string | undefined): string | null {
  if (value === undefined) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // reported below
  }
  throw new InkformOptionsError(`\`pageActions.mcpUrl\` must be an absolute URL or a path from the site root, got "${value}".`);
}

export function resolveOptions(options: InkformOptions, host: HostConfig): ResolvedOptions {
  const base = normalizeBase(options.base ?? '/docs');
  const siteBase = normalizeBase(host.siteBase, 'Astro base');
  const publicBase =
    options.publicBase === undefined ? `${siteBase}${base}` : normalizeBase(options.publicBase, 'publicBase');

  const docs = options.docs ?? true;
  if (!docs) {
    // These work off the docs pages, which a blog-only site doesn't have.
    for (const key of ['search', 'llmsTxt', 'pageActions', 'markdown', 'sitemap', 'robotsTxt'] as const) {
      if (options[key]) {
        throw new InkformOptionsError(`\`${key}\` needs docs pages, so it can't be on with \`docs: false\`.`);
      }
    }
  }

  const site = resolveSite(options, host);
  const sitemap = docs && (options.sitemap ?? false);
  const robotsTxt =
    docs && options.robotsTxt
      ? { disallow: (typeof options.robotsTxt === 'object' && options.robotsTxt.disallow) || [] }
      : null;
  if (sitemap && !site) {
    throw new InkformOptionsError('`sitemap` lists absolute URLs, so it needs `site` (the docs\' origin, like "https://docs.example.com").');
  }
  for (const disallowed of robotsTxt?.disallow ?? []) {
    if (!disallowed.startsWith('/')) {
      throw new InkformOptionsError(`\`robotsTxt.disallow\` paths start with "/", got "${disallowed}".`);
    }
  }

  const titleTemplate = options.titleTemplate ?? null;
  if (titleTemplate !== null && !titleTemplate.includes('%s')) {
    throw new InkformOptionsError(`\`titleTemplate\` needs "%s" where the page's title goes, got "${titleTemplate}".`);
  }
  if (options.head !== undefined && !options.head.endsWith('.astro')) {
    throw new InkformOptionsError(`\`head\` must be an Astro component (a .astro file), got "${options.head}".`);
  }

  const pageActionsOption = options.pageActions ?? true;
  const pageActions =
    docs && pageActionsOption
      ? {
          mcpUrl: resolveMcpUrl(typeof pageActionsOption === 'object' ? pageActionsOption.mcpUrl : undefined),
          mcpName: (typeof pageActionsOption === 'object' && pageActionsOption.mcpName) || null,
        }
      : null;

  const theme = options.theme ?? (docs ? 'galley' : 'plain');
  const isBuiltIn = (BUILT_IN_THEMES as readonly string[]).includes(theme);

  return {
    base,
    siteBase,
    publicBase,
    contentRoot: path.resolve(host.root, options.contentRoot ?? './content'),
    docs,
    theme: isBuiltIn ? theme : path.resolve(host.root, theme),
    customCss: (options.customCss ?? []).map((file) => path.resolve(host.root, file)),
    components: options.components ? path.resolve(host.root, options.components) : null,
    search: docs && (options.search ?? true),
    mermaid: options.mermaid ?? false,
    llmsTxt: docs && (options.llmsTxt ?? true),
    credits: options.credits ?? false,
    trailingSlash: host.trailingSlash,
    csp: host.csp,
    cspAlgorithm: host.cspAlgorithm ?? 'SHA-256',
    site,
    titleTemplate,
    head: options.head ? path.resolve(host.root, options.head) : null,
    pageActions,
    markdown: docs && (options.markdown ?? true),
    codeCopy: options.codeCopy ?? true,
    sitemap,
    robotsTxt,
  };
}

/** Integrations that set up their own JSX compilation. */
const JSX_INTEGRATIONS = ['@astrojs/react', '@astrojs/preact', '@astrojs/solid-js', '@astrojs/vue'];

/**
 * Whether the integration should have Vite compile `.jsx`/`.tsx` as React's
 * automatic JSX, so a `components` module can be written in JSX. Astro's
 * tsconfig preset leaves JSX uncompiled (`"jsx": "preserve"`) unless a UI
 * integration sets it up, so a site without one fails to parse the module.
 * Not done when another integration compiles JSX, or when the site sets
 * `vite.oxc.jsx` itself.
 */
export function needsReactJsx(components: string | null, integrations: readonly { name: string }[], viteOxcJsx: unknown): boolean {
  if (!components || !/\.[jt]sx$/.test(components) || viteOxcJsx !== undefined) return false;
  return !integrations.some((i) => JSX_INTEGRATIONS.includes(i.name));
}

/** The catch-all route pattern every docs page is served from. */
export function docsRoutePattern(base: string): string {
  return `${base}/[...slug]`;
}
