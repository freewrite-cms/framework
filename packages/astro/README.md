# @inkform/astro

Serve an Inkform content folder from any Astro 7 site: docs pages from
`docs.json` and MDX, the API Reference from an OpenAPI spec, a blog and a
changelog, `llms.txt`, and Pagefind search. Everything lives under one base
path (`/docs` by default), so the rest of the site stays yours.

The pages are the same as the Next.js themes': the MDX goes through
[`@inkform/framework`](../framework)'s pipeline and component kit, styled by
its `fw-*` classes and `--fw-*` tokens. React renders that kit at build time;
the browser gets plain HTML and a few small scripts, and no React.

Only want the blog? With `docs: false` the integration adds no routes, and
your own pages list and render posts inside your own layout: see
[Blog in your own pages](#blog-in-your-own-pages).

## What it adds

| Route | What |
| --- | --- |
| `<base>` and `<base>/<slug>` | Every page listed in `content/docs/docs.json` |
| `<base>/<api-tab>` and `<base>/<api-tab>/operations/<operationId>` | The API Reference, when a docs.json tab has `openapi` (`<api-tab>` is the tab's label, slugified: `api-reference`) |
| `<base>/blog`, `<base>/blog/<slug>` | When `content/blog/` has published posts |
| `<base>/changelog` | When `content/changelog/` has entries (see [Changelog](#changelog)) |
| `<base>/<page>.md` | Every page as Markdown, at its URL plus `.md`: `<base>/index.md` for the docs home, `<base>/quickstart.md`, API operations, blog posts and changelog entries (`<base>/changelog/<entry>.md`). See [Page actions and Markdown copies](#page-actions-and-markdown-copies) |
| `<base>/llms.txt`, `<base>/llms-full.txt` | The [llms.txt](https://llmstxt.org) index (its links match the pages', `base` and trailing slash included, and are absolute when [`site`](#page-metadata) is known) and the full corpus |
| `<base>/sitemap.xml`, `<base>/robots.txt` | Only with the `sitemap` and `robotsTxt` options |
| `<base>/_pagefind/` | The search index, written after `astro build` |

Every route is prerendered, including in an `output: 'server'` app, so the
pages are static files a CDN serves and Pagefind can index.

## Requirements

- Astro 7 and Node.js 22.23 or later.
- `react` and `react-dom` 19 in the site. They run at build time only, to
  render the framework's components; you don't need `@astrojs/react`.
- `mermaid`, only if you turn on the `mermaid` option.

## Install

```bash
npm install @inkform/astro react react-dom
```

```ts
// astro.config.ts
import { defineConfig } from 'astro/config';
import inkform from '@inkform/astro';

export default defineConfig({
  integrations: [
    inkform({
      base: '/docs',
      contentRoot: './content',
    }),
  ],
});
```

Then add `content/docs/docs.json` and your pages. The content format is the
framework's, unchanged: see
[ARCHITECTURE.md §1](../framework/ARCHITECTURE.md#1-content-model). A content
folder made for a Next.js theme works as it is.

```
content/
  docs/
    docs.json
    openapi.json        # optional, named by a docs.json tab
    index.mdx
    quickstart.mdx
  blog/                 # optional
  changelog/            # optional
```

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `docs` | `true` | Serve docs pages and the routes above. `false` for a site that only renders Inkform's blog in its own pages: no docs.json, no routes, `search` and `llmsTxt` off, `theme` defaults to `'plain'`. See [Blog in your own pages](#blog-in-your-own-pages). |
| `base` | `'/docs'` | Where the routes are mounted. `'/'` makes the docs the whole site. |
| `publicBase` | `base` | The path prefix readers see in links, when something in front of the site serves the docs from another place (see [Host mode](#serve-the-docs-from-their-own-host)). Astro's own `base` is added for you. |
| `contentRoot` | `'./content'` | The folder holding `docs/docs.json`, relative to the project root. |
| `theme` | `'galley'` | `'galley'`, `'plain'` (the framework's neutral tokens), or a path to your own CSS file of `--fw-*` overrides. |
| `customCss` | `[]` | More CSS files to load after the theme, on docs pages and with the `Content` component. |
| `components` | none | A module of your own MDX components, relative to the project root (see [Your own components](#your-own-components)). |
| `search` | `true` | Build a Pagefind index after `astro build` and show the search dialog. |
| `mermaid` | `false` | Draw ```` ```mermaid ```` fences as diagrams in the browser. Needs `npm install mermaid`. Off, they show their source. |
| `llmsTxt` | `true` | Serve `llms.txt` and `llms-full.txt`. |
| `credits` | `false` | Show a small "Built with Inkform" link, to the [Inkform repository](https://github.com/inkform-dev/framework), under every docs page. |
| `site` | Astro's `site` | The origin readers reach the docs at (`'https://docs.example.com'`), for canonical links, `og:url`, absolute `llms.txt` links and the sitemap. Defaults to the origin of Astro's own `site` unless `publicBase` is set. See [Page metadata](#page-metadata). |
| `titleTemplate` | `'%s · <name>'` | The `<title>` of a docs page, `%s` being the page's title. |
| `head` | Inkform's | An Astro component that prints the docs pages' `<head>` metadata in place of Inkform's, or adds to it. See [Your own head component](#your-own-head-component). |
| `pageActions` | `true` | "Copy Markdown" and the "Open" menu under each doc page's title. `{ mcpUrl }` adds the editor installs of your MCP server. See [Page actions and Markdown copies](#page-actions-and-markdown-copies). |
| `markdown` | `true` | Serve every page as Markdown at its URL plus `.md`. |
| `codeCopy` | `true` | A Copy button on the code blocks in docs pages. |
| `sitemap` | `false` | Serve `<base>/sitemap.xml`. Needs `site`. |
| `robotsTxt` | `false` | Serve `<base>/robots.txt`, for docs at the root of their own host. `{ disallow: ['/api/'] }` keeps crawlers out of paths. |

## Components

Every component in the framework's kit works in MDX without imports: `Callout`,
`Note`, `Tip`, `Info`, `Warning`, `Danger`, `Check`, `:::info` style callouts,
`Card`, `CardGroup`, `Columns`, `Steps`, `Step`, `Tabs`, `Tab`, `Accordion`,
`AccordionGroup`, `CodeGroup`, `ParamField`, `ResponseField`, `Expandable`,
`Frame`, `Tooltip`, `Embed`, `Mermaid`, `ApiLink`, `ApiReference`, `Hero`,
`AuthorBio`, `RelatedPosts`, `NewsletterCTA`, `Playground`. A component the kit
doesn't have renders as a visible marker instead of failing the build.

The interactive ones are rendered in full on the server (every tab panel,
every code sample) and switched by small scripts in the browser, so readers
without JavaScript, search and view-source see all of it. Accordions and
`Expandable` are `<details>` elements and need no script at all.

`<ApiLink operationId="…">` links to that operation's page and fails the
build if the operation doesn't exist.

### Your own components

Point `components` at a module, and every export whose name starts with a
capital letter works in MDX without imports, next to the kit's components:

```ts
inkform({
  components: './src/mdx-components.tsx',
  customCss: ['./src/styles/docs.css'], // styles for them, if they need any
});
```

```tsx
// src/mdx-components.tsx
import { Frame } from '@inkform/framework/components';

export function Screenshot({ file, caption }: { file: string; caption: string }) {
  return (
    <Frame caption={caption}>
      <img src={`/screenshots/${file}`} alt={caption} />
    </Frame>
  );
}
```

```mdx
<Screenshot file="create-app.png" caption="Create the app." />
```

- They are React components, rendered to HTML at build time like the kit.
  Props and children work; state and effects don't run in the browser.
- A name the kit also has (`Frame`, `Card`) replaces the kit's component on
  every page.
- `export default { Screenshot }` works too. Exports that aren't components
  (helpers, constants) are ignored.
- The kit's components are exported from `@inkform/framework/components`,
  which `@inkform/astro` installs, so yours can wrap them. With a strict
  package manager (pnpm), add `@inkform/framework` to your dependencies.
- A `.tsx` or `.jsx` module works without `@astrojs/react`: when the site has
  no UI framework integration, the integration has Vite compile JSX for
  React. With Preact, Solid or Vue installed, those compile JSX instead, so
  write the module with `createElement` from `react` in a `.ts` file. For
  type checking, set `"jsx": "react-jsx"` and `"jsxImportSource": "react"`
  in `tsconfig.json`.
- Image `src`s and links they render get Astro's `base` like the rest of the
  content.

Links in content written from the site root, the way content for a Next.js
theme is (`[Quickstart](/quickstart)`), get the docs base added when they point
at a docs page. See [Astro's `base` and `trailingSlash`](#astros-base-and-trailingslash)
for the rest.

## Page metadata

Every docs page prints its `<title>`, description, favicon and Open Graph
tags (`og:type`, `og:site_name`, `og:title`, `og:description`,
`twitter:card`), and a `<link rel="alternate" type="text/markdown">` to its
Markdown copy. With [`site`](#options) known it adds the canonical link and
`og:url`:

```ts
inkform({
  base: '/docs',
  publicBase: '',                   // docs.example.com/<page> is served from /docs/<page>
  site: 'https://docs.example.com', // so absolute URLs are on the docs host
  titleTemplate: '%s · Example docs',
});
```

```html
<title>Quickstart · Example docs</title>
<link rel="canonical" href="https://docs.example.com/quickstart" />
<link rel="alternate" type="text/markdown" href="https://docs.example.com/quickstart.md" />
<meta property="og:url" content="https://docs.example.com/quickstart" />
```

- The page's title is its docs.json title, an operation's summary, or the
  tab's label on the API Reference. A page whose title is docs.json's `name`
  gets the name alone.
- The description is a doc page's or post's frontmatter `description`. On the
  API Reference it's the first paragraph of the spec's `info.description` (or
  the operation's `description`) as plain text; the page itself renders the
  whole description as Markdown.
- `site` is an origin only. The path readers see comes from `publicBase` (and
  Astro's `base`), the same as every link.
- Without `site`, Astro's own `site` is used when the docs links are the ones
  Astro serves them at (`publicBase` left alone). With a custom `publicBase`,
  set `site` yourself, or pages print no canonical link and `llms.txt` links
  stay root-relative.

### Your own head component

`head` replaces the component that prints those tags. It gets the page's
details as props, typed `HeadProps`:

| Prop | What |
| --- | --- |
| `title`, `documentTitle` | The page's own title, and the `<title>` from `titleTemplate` |
| `description` | Plain text, or `null` |
| `kind` | `doc`, `api-index`, `api-operation`, `blog-index`, `blog-post` or `changelog` |
| `path` | The page below the docs base: `''` for the home, `quickstart`, `api-reference/operations/list-plants` |
| `href`, `canonical` | The page's link, and its absolute URL on `site` (or `null`) |
| `markdownUrl` | Its `.md` copy, or `null` |
| `operation` | `{ operationId, method, path, summary }` on an operation page, else `null` |
| `siteName`, `site`, `favicon` | docs.json's `name`, the `site` option, docs.json's favicon as the browser requests it |

To keep Inkform's tags and add your own, render its `Head` in yours. A
`<script>` here runs on docs pages only:

```ts
inkform({ head: './src/docs/DocsHead.astro' });
```

```astro
---
// src/docs/DocsHead.astro
import Head from '@inkform/astro/components/Head.astro';
import type { HeadProps } from '@inkform/astro';

type Props = HeadProps;
---

<Head {...Astro.props} />
<meta name="twitter:site" content="@example" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />

<script>
  import './docs-analytics';
</script>
```

Leave `<Head>` out to write every tag yourself: your own titles for some
pages, descriptions for operations. The color-scheme script and the page's
stylesheet aren't part of it; they're always printed.

### Sitemap and robots.txt

For docs on their own host, `sitemap: true` serves `<base>/sitemap.xml` with
every page's URL on `site`, and `robotsTxt` serves `<base>/robots.txt`,
naming the sitemap:

```ts
inkform({
  base: '/docs',
  publicBase: '',
  site: 'https://docs.example.com',
  sitemap: true,
  robotsTxt: { disallow: ['/api/'] },
});
```

```
User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://docs.example.com/sitemap.xml
```

Docs under a path of a bigger site belong in that site's sitemap (for
example with `@astrojs/sitemap`), so both are off by default.

## Page actions and Markdown copies

Under each doc page's title, as in the Next.js themes:

- **Copy Markdown** copies the page's Markdown copy, `<page>.md`.
- **Open** lists "View as Markdown", then links that ask ChatGPT, Claude,
  Google, Perplexity or Grok about the page, and commands to copy for Claude
  Code, Codex, OpenCode and Antigravity (`claude "Read https://… and help me
  understand it"`).

The menu is HTML from the build, opened and closed by a small script, with
the framework's `fw-page-action*` markup and styles. The prompts carry the
page's absolute URL: from `site` when it's known, otherwise from the
browser's address bar.

If your docs have an MCP server (`@inkform/framework/mcp` in an API route,
say), name it to add **Open in Cursor** and **Open in VS Code**, which install
it into the reader's editor:

```ts
inkform({ pageActions: { mcpUrl: '/api/mcp', mcpName: 'Example docs' } });
```

`pageActions: false` leaves them out. The Markdown copies are separate
(`markdown: false` turns them off, and the actions lose their Markdown
entries). Each `.md` file is the page as the framework's `buildMarkdownPage()`
writes it: a `# title`, the description, and the content with components
reduced to Markdown. Operations get their parameters, request body and
responses. Serve `.md` files as `text/markdown` if your host doesn't.

### Copy buttons on code

Every code block in the docs content gets a Copy button in its corner, shown
on hover and focus (always on touch screens). Code inside an element with
`data-fw-no-copy` is left alone, for a component of yours with its own button.
`codeCopy: false` turns them off. The API Reference's request samples have
their own.

## Blog in your own pages

The blog pages the integration adds live under `base` in Inkform's docs
layout. A site that wants its posts at its own URLs, in its own header and
footer, renders them itself with two exports:

- `@inkform/astro/blog`: `getBlogPosts()` (live posts, newest first, in the
  framework's `BlogPost` shape), `getBlogPost(slug)`, and
  `renderContent(postOrMdx, className?)` for the HTML and its stylesheet.
- `@inkform/astro/components/Content.astro`: prints one body, rendered with
  the framework's pipeline and kit (GFM, Shiki, callouts, tabs, steps, your
  `components`), inside `.fw-prose`.

```ts
// astro.config.ts: a site with no docs, only Inkform's blog
inkform({ docs: false, contentRoot: './content', customCss: ['./src/styles/prose.css'] });
```

```astro
---
// src/pages/blog/[slug].astro
import { getBlogPosts, type BlogPost } from '@inkform/astro/blog';
import Content from '@inkform/astro/components/Content.astro';
import Layout from '../../layouts/Layout.astro';

export async function getStaticPaths() {
  return (await getBlogPosts()).map((post) => ({ params: { slug: post.slug }, props: { post } }));
}
const { post } = Astro.props as { post: BlogPost };
---

<Layout title={post.title} description={post.description}>
  <h1>{post.title}</h1>
  <Content post={post} class="my-prose" />
</Layout>
```

- Posts come from `<contentRoot>/blog/*.mdx`, the same files and frontmatter
  as the Next.js themes. Drafts, and scheduled posts dated after today, are
  left out.
- `Content` loads `@inkform/framework/prose.css` (content styles with no
  global reset), then `theme` and `customCss`. Map your palette onto the
  `--fw-*` tokens there.
- A body of Markdown, code and callouts ships no JavaScript. Tabs, code
  groups and subscribe forms bring in the kit's small script, on that page
  only; Mermaid diagrams the renderer, when `mermaid` is on.
- Shiki's colors are moved out of `style` attributes into a `<style>` printed
  with the body, and registered with Astro's CSP when `security.csp` is on.
- With docs on, the same exports work too, and `<ApiLink>` and links to docs
  pages resolve as they do in docs.

[`examples/astro-blog`](../../examples/astro-blog) is a complete static site
built this way.

## Changelog

`content/changelog/` turns on `<base>/changelog`: one page with every entry,
newest first, each under its date and version, and the entries listed in the
on-this-page rail. Write one MDX file per release, named
`YYYY-MM-DD-<slug>.mdx`:

```
content/changelog/
  2026-10-23-v0-2-0.mdx
  2026-09-02-v0-1-0.mdx
```

```mdx
---
title: Faster search
date: 2026-10-23
version: 0.2.0
---

### Added

- Results highlight the words you searched for.

### Fixed

- Links under a base path.
```

| Frontmatter | What |
| --- | --- |
| `title` | The entry's heading. |
| `date` | `YYYY-MM-DD`. Entries are sorted by it, newest first, and it's shown above the title. |
| `version` | Optional. Shown after the date as `v0.2.0`; a `v` you write isn't doubled. |
| `status` | Optional. `published` (the default); `draft` leaves the entry out; `scheduled` leaves it out of builds before its `date`. |
| `tags` | Optional. Read by the framework's loader, not shown. |

- The file name without its date is the entry's anchor:
  `<base>/changelog#v0-2-0`. When two files share a name, the oldest entry
  keeps it and newer ones get `-2`, `-3`.
- Group changes under `###` headings (Added, Changed, Fixed). Their ids are
  scoped to the entry (`#v0-2-0-fixed`), so every release can use the same
  headings.
- The body is MDX, with the kit's components and your own.
- The header gets a Changelog link, `llms.txt` links the page, `llms-full.txt`
  includes every entry, and search finds entries under the Changelog filter.
- The folder and format are the same as the Next.js themes' `/changelog`.

## Astro's `base` and `trailingSlash`

Write links from the site root, as if the site were served from `/`, and the
integration writes them for wherever it is served. With
`base: '/my-project'` and `trailingSlash: 'always'` in `astro.config`, and the
docs at `/docs`:

| Written in docs.json or MDX | Becomes |
| --- | --- |
| `/quickstart` or `/docs/quickstart` (a docs page) | `/my-project/docs/quickstart/` |
| `/` (the site's home) | `/my-project/` |
| `/pricing`, `/screenshots/setup.png` (anything else on the site) | `/my-project/pricing`, `/my-project/screenshots/setup.png` |
| `https://…`, `//cdn…`, `#section`, `../relative` | unchanged |

This covers docs.json's `navbarLinks`, `anchors`, `cta`, `logo`, `favicon` and
sidebar entries with an `href`, links and images in MDX, and the sidebar,
breadcrumbs, prev/next, search results and `llms.txt`. A link that already
starts with Astro's base is left alone. Docs-page links end in a slash when
`trailingSlash` is `'always'`; other paths keep the slash you wrote, since
they may be files.

## Theming

A theme is a CSS file that overrides the framework's `--fw-*` tokens. The
default, `galley`, is Inkform's warm paper and ink with a proof-red accent,
ported from [`templates/galley`](../../templates/galley). `plain` keeps the
framework's neutral defaults.

Your own theme:

```ts
inkform({ theme: './src/styles/docs-theme.css' });
```

```css
/* src/styles/docs-theme.css */
:root {
  --fw-primary: #0f766e;
  --fw-font: 'Inter Variable', system-ui, sans-serif;
  --fw-radius: 8px;
}
html.dark {
  --fw-bg: #0b1210;
  --fw-primary: #2dd4bf;
}
```

The full token list is in §11 of the framework's
[ARCHITECTURE.md](../framework/ARCHITECTURE.md).
Dark mode is the `dark` class on `<html>`, set before first paint and saved in
`localStorage['fw-theme']`, as in the Next.js themes.

The sidebar's group names and the "On this page" title are small tracked
capitals, as in the Next.js themes. Three variables change that, for example
to sentence case:

```css
:root {
  --fw-label-transform: none;        /* default: uppercase */
  --fw-label-letter-spacing: normal; /* default: 0.07em */
  --fw-label-font-size: 0.8125rem;   /* default: 0.7rem */
}
```

On screens 40rem wide and under, the header keeps one row: the tabs and
navbar links move to the menu drawer, the ⌘K hint is hidden, and a long site
name is cut with an ellipsis. Galley keeps its row of tabs under the logo.

Galley names General Sans, Newsreader and JetBrains Mono but loads none of
them, so nothing is fetched from a font CDN. To use them, add `@font-face`
rules through `customCss` (for example from `@fontsource-variable/newsreader`).

The docs CSS is imported by the docs pages only. Astro links it on those pages
and nowhere else, so it never reaches the rest of the site, and the site's own
CSS (Tailwind or anything else) isn't loaded on the docs pages unless you add
it with `customCss`.

## Search

`astro build` prerenders the docs, then Pagefind indexes each page's article
(`[data-pagefind-body]`, not the navigation) and writes the index to
`<base>/_pagefind/` in the build output. The dialog opens with the Search
button, ⌘K or Ctrl+K, or a `?q=` in the URL; a result opens with its words
highlighted. In `astro dev` there is no index yet, and the dialog says so.

## Content Security Policy

The docs pages work under Astro's `security.csp`:

- No inline event handlers. Every script is a module Astro bundles and hashes.
- The two inline elements a page has, the script that sets dark mode before
  paint and one `<style>` holding the page's syntax colors, register their
  hashes through `Astro.csp`.
- Shiki and a few components write `style="…"` attributes, which a policy
  without `'unsafe-inline'` blocks. The integration moves them into that one
  hashed `<style>` element, so code keeps its colors.

Some things need more than hashes, and the docs pages add them to their own
policy only, never the rest of the site:

| On | Adds | Why |
| --- | --- | --- |
| Every docs page, when `search` is on | `script-src 'self' 'wasm-unsafe-eval'` | Pagefind compiles WebAssembly. |
| Pages with a Mermaid diagram | `style-src 'self' 'unsafe-inline'` | Mermaid's SVG carries its own `<style>` and style attributes. |

Two things are yours to allow, because only you know the hosts:

- **Try It** sends requests from the browser to your API, so add its origin to
  `connect-src` (for example `connect-src 'self' https://api.example.com`).
- **`<Embed>`** iframes need their host in `frame-src`.

## Host apps

The integration adds routes under `base` and nothing else: no middleware, no
changes to `/`, no global CSS or scripts on the site's own pages. It works in
`output: 'static'` and `output: 'server'` apps.

### Middleware

If the site has middleware that routes or rewrites requests, let `<base>/*`
through untouched. In a production build the docs are static files, which
Vercel and the Node adapter serve before the app's middleware runs; in
`astro dev` every request goes through it.

### Serve the docs from their own host

To put the docs on `docs.example.com` while the app keeps the `/docs` routes,
map the host onto the path in front of the site, and tell the integration
which prefix readers see:

```ts
inkform({
  base: '/docs',
  // '' on the docs host, '/docs' on the main host.
  publicBase: process.env.DOCS_HOST_MODE === 'hosts' ? '' : '/docs',
});
```

Set `site` to the docs host, so canonical links, `llms.txt` and the page
actions' prompts use it rather than the main host (see
[Page metadata](#page-metadata)).

Because the pages are prerendered, the mapping has to reach the static files:
a platform rewrite (`docs.example.com/:path*` → `/docs/:path*`), or middleware
that fetches `/docs/<path>` for requests on the docs host. A middleware
`rewrite()` to a prerendered route doesn't work in production, since
prerendered pages aren't in the server build. The simplest setup keeps `/docs`
in the URL on the docs host too (`publicBase: '/docs'`, the default) and only
redirects `docs.example.com/` to `/docs`.

## Deploy on Vercel

```ts
// astro.config.ts
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  integrations: [inkform({ base: '/docs' })],
});
```

The docs pages and the search index end up in `.vercel/output/static/` and are
served from Vercel's CDN; the rest of the app runs as functions as before.
Nothing else to configure. `@astrojs/node` works the same way (the example
uses it): the docs are static files in the client output.

The pages are prerendered in Node, reading the content folder from disk, so
the build has to run in Node, as it does with these two adapters.

## How it works

- `injectRoute` adds one prerendered route, `<base>/[...slug]`, whose
  `getStaticPaths` reads docs.json, the spec, and the blog and changelog
  folders (plus two endpoints for `llms.txt`). Two sources claiming one URL
  fail the build with both names.
- MDX is compiled with the framework's own pipeline (`compileMdx` from
  `@inkform/framework/mdx-options`: GFM, `:::` callouts, heading ids, Shiki via
  rehype-pretty-code, Mermaid fences) and rendered with `react-dom/static`. API
  operation pages are the framework's `OperationPage`, rendered the same way.
- The shell (header, sidebar, TOC, pagination, breadcrumbs) is Astro
  components with the framework's markup and classes.
- Scripts in the browser: the drawer, theme toggle and TOC highlight; tabs and
  code groups; code copy buttons; page actions; search; the API sample pickers
  and Try It; diagrams. Each page loads only the ones it uses.
- `@inkform/framework` and this package ship TypeScript source, which Astro
  compiles. Nothing to configure.

## Known limits

- One docs site per Astro project: the framework's content loaders read one
  content folder.
- docs.json icon names aren't drawn; the framework ships no icon set, so they
  render as its small placeholder, as in the Next.js themes.
- No Ask AI box and no MCP route. Both need a server route with an API key;
  the framework's `@inkform/framework/ai` and `/mcp` work in an Astro API route
  if you want them. `pageActions.mcpUrl` then adds the editor installs.
- A code block title is `title="…"` in the fence's meta (```` ```bash title="npm" ````),
  as rehype-pretty-code reads it.

## Develop in this repo

```bash
npm install
npm test --workspace=@inkform/astro          # unit tests
npm run build --workspace=@inkform/example-astro-docs
npm run test:e2e --workspace=@inkform/example-astro-docs   # Playwright, builds the example first
```

[`examples/astro-docs`](../../examples/astro-docs) is a host app with its own
home page, a React island, Astro's CSP on, and every component on one page.
