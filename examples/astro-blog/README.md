# Example: Inkform's blog in your own Astro pages

A static Astro site that uses `@inkform/astro` with `docs: false`. The
integration adds no routes; the site's pages list posts with
`getBlogPosts()` from `@inkform/astro/blog` and render each body with the
`Content` component, inside the site's own layout.

```bash
npm run dev     # http://localhost:4321
npm run build   # builds dist/ and checks it (scripts/check-build.mjs)
```

- `content/blog/*.mdx`: posts, in the framework's frontmatter format.
- `src/pages/blog/[slug].astro`: one page per post.
- `src/styles/prose.css`: the site's palette on the `--fw-*` tokens.

`cookie` is a direct dependency only because of this monorepo's hoisting:
another workspace puts an older `cookie` at the root, where Astro's build
would find it. A standalone site doesn't need it.
