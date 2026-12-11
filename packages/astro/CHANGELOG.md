# Changelog — @inkform/astro

Versions track `packages/astro/package.json`. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.4.0] — 2026-12-11

Needs `@inkform/framework` 0.9.0, for its `./ai-tools`, `./ai-tool-icons` and
`./glyphs` exports. The dependency range is `^0.9.0`.

### Added

- `site` option: the origin readers reach the docs at
  (`'https://docs.example.com'`), for docs on another host than Astro's
  `site`. It drives the canonical link and `og:url` on every page, absolute
  links in `llms.txt`, the page actions' prompts and the sitemap. Without it,
  the origin of Astro's `site` is used while `publicBase` is left at its
  default.
- Every docs page prints its Open Graph tags (`og:type`, `og:site_name`,
  `og:title`, `og:description`, `og:url`), `twitter:card`, and a
  `<link rel="alternate" type="text/markdown">` to its Markdown copy.
- `titleTemplate` option: the `<title>` of a docs page, `%s` being the page's
  title. Default `'%s · <docs.json name>'`, as before.
- `head` option: an Astro component that prints the docs pages' `<head>`
  metadata in place of Inkform's, with the page's details as props
  (`HeadProps`, exported as a type). Render
  `@inkform/astro/components/Head.astro`, a new export, in it to keep
  Inkform's tags and add your own, or a script that runs on docs pages only.
- Page actions (`pageActions`, on by default): "Copy Markdown" and the "Open"
  menu under each doc page's title, as in the Next.js themes, rendered at
  build time from the framework's AI-tool registry. `{ mcpUrl, mcpName }` adds
  "Open in Cursor" and "Open in VS Code".
- Markdown copies (`markdown`, on by default): every doc page, API operation,
  blog post and changelog entry at its URL plus `.md` (`<base>/index.md` for
  the home).
- A Copy button on the code blocks of docs pages (`codeCopy`, on by default).
  Code inside `[data-fw-no-copy]` is left alone.
- `sitemap` and `robotsTxt` options: `<base>/sitemap.xml` with every page on
  `site`, and `<base>/robots.txt` naming it, for docs on their own host. Both
  off by default.

### Changed

- The API Reference renders the spec's `info.description` as Markdown
  (CommonMark, as OpenAPI defines it) instead of one plain paragraph, and its
  meta description is the first paragraph as plain text. An operation page's
  meta description is plain text too. A description that isn't valid MDX is
  shown as text, with a warning.

## [0.3.0] — 2026-12-08

### Added

- `docs` option. `docs: false` is for a site that only wants Inkform's blog
  in its own pages: no `docs/docs.json` is needed and no routes are added.
  `search` and `llmsTxt` are off with it (turning either on is an error), and
  `theme` defaults to `'plain'` so the site's own design isn't repainted.
- `@inkform/astro/blog`: `getBlogPosts()`, `getBlogPost(slug)` and
  `renderContent(postOrMdx, className?)`, for listing and rendering posts in
  a site's own pages, with docs on or off.
- `@inkform/astro/components/Content.astro`: prints one MDX body through the
  framework's pipeline and kit, with its moved inline styles. It loads the
  kit's script only when the body has tabs, a code group or a subscribe form,
  so a plain post ships no JavaScript.
- `examples/astro-blog`: a static, blog-only site built with the above. Its
  build checks the output.

### Changed

- `PageRenderer.mdx()` takes an optional class for the `.fw-prose` wrapper.

## [0.2.0] — 2026-10-27

### Fixed

- Headings inside changelog entries no longer share ids across entries: each
  entry's heading and footnote ids are scoped to it (`#v0-2-0-added`), and
  two entries whose files share a name get distinct anchors. A `version`
  written with its `v` (`v1.2.0`) no longer shows as `vv1.2.0`, and the date
  is a `<time>` element.
- Every link the integration prints respects Astro's `base`. Site-root links
  in docs.json (`navbarLinks`, `anchors`, `cta`, sidebar entries with an
  `href`) and in MDX that aren't docs pages (`/`, `/pricing`) get the base in
  front, as images already did; docs-page links still go through the docs
  base. Links already under the base are left alone, so sites that wrote it
  out by hand keep working.
- MDX links written with the docs base (`/docs/quickstart`) are recognized as
  docs pages, so they get `publicBase` and the trailing slash too.
- `llms.txt` links follow Astro's `trailingSlash`, like the pages. The index is
  built from the site's own route table now, so operation links also match
  the pages for specs without `operationId`s.
- The header fits a 375px screen: on screens 40rem and under the tab row moves
  to the drawer (galley keeps its own row), the ⌘K hint is hidden, and a long
  site name gets an ellipsis.
- API operation pages no longer scroll sideways on phones: the stacked
  column stays the width of the screen and long code samples scroll inside
  their block.

### Added

- `components` option: a module of the site's own MDX components. Every
  capitalized export works in MDX without imports, next to the kit's, and a
  kit name it reuses replaces the kit's component. A `.tsx`/`.jsx` module
  works in a site without `@astrojs/react`: the integration has Vite compile
  its JSX for React when no UI integration does.
- `credits` option: a small "Built with Inkform" link to the Inkform repository
  under every docs page. Off by default.
- README: how to write changelog entries (file names, frontmatter, anchors).
- `--fw-label-transform`, `--fw-label-letter-spacing` and
  `--fw-label-font-size` set the case, tracking and size of the sidebar's
  group names and the "On this page" title, which stay small uppercase by
  default.

## [0.1.0] — 2026-10-23

First release. Needs `@inkform/framework` 0.8.0, which adds
`./mdx-options`, `./routes`, `./mermaid/render`, `./openapi-render/try-it`,
`./openapi-render/sample` and `buildLlmsTxt({ basePath })`.

### Added

- `inkform(options)`: an Astro 7 integration that adds prerendered routes
  under `base` (default `/docs`) for every docs.json page, the API Reference
  (an index and a page per operation), the blog and changelog when their
  folders have entries, and `llms.txt` / `llms-full.txt`.
- MDX through the framework's own pipeline (`compileMdx`), every kit
  component available without imports, rendered to static HTML by React at
  build time. Site-root links to docs pages get the base added.
- The shell (header with tabs, sidebar, TOC, breadcrumbs, pagination, mobile
  drawer, theme toggle) as Astro components with the framework's `fw-*`
  markup.
- Browser behaviour without React: tabs, code groups, TOC highlight, drawer,
  theme toggle, search dialog, API sample pickers, Try It, newsletter form,
  Mermaid diagrams (opt-in).
- Pagefind index after `astro build`, written to `<base>/_pagefind/`.
- Themes as CSS token files: `galley` (default, ported from
  `templates/galley`), `plain`, or your own file; `customCss` for more.
- Works under Astro's `security.csp`: inline styles from Shiki move into one
  hashed `<style>`, the theme script's hash is registered, and search and
  diagram pages add what they need to their own policy only.
- `publicBase` for hosts that serve the docs from another path or host.
