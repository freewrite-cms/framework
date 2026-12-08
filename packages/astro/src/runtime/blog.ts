/// <reference path="../virtual.d.ts" />
/**
 * Blog posts for a site's own pages: the published posts from the content
 * folder's `blog/`, and each post's MDX rendered through the framework's
 * pipeline and component kit, the same HTML the injected blog pages show.
 *
 * With docs on, rendering goes through the docs site (loadSite), so
 * `<ApiLink>` and links to docs pages resolve the way they do in docs. With
 * `docs: false` there's no docs.json to read: links only gain Astro's `base`.
 */

import config from 'virtual:@inkform/astro/config';
import siteComponentsModule from 'virtual:@inkform/astro/components';
import { loadBlogPosts, type BlogPost } from '@inkform/framework/content';
import { assetRewriter, siteHrefRewriter } from './inline-styles';
import { userComponents } from './mdx-components';
import { needsKitScript, PageRenderer } from './render';

export { needsKitScript };
import { createLinker } from './routes';
import { loadSite } from './site';

/** One post's body, ready to print. */
export interface RenderedContent {
  /** The body inside a `.fw-prose` div. */
  html: string;
  /**
   * Rules for the inline styles moved out of `html` (Shiki's token colors, a
   * card grid's columns). Print them in a `<style>` on the same page.
   */
  css: string;
  /** The body has tabs, a code group or a subscribe form, which need the kit's script. */
  interactive: boolean;
  /** The body has a Mermaid diagram, drawn in the browser when the `mermaid` option is on. */
  diagrams: boolean;
}

function readPosts(): BlogPost[] {
  process.env.DOCS_CONTENT_ROOT = config.contentRoot;
  return loadBlogPosts();
}

let cachedPosts: BlogPost[] | null = null;

/**
 * Every live post (published, or scheduled for today or earlier), newest
 * first. Read once per build; in `astro dev` on every call, so edits show on
 * reload.
 */
export async function getBlogPosts(): Promise<BlogPost[]> {
  if (import.meta.env.DEV) return readPosts();
  cachedPosts ??= readPosts();
  return cachedPosts;
}

/** The live post with this slug, or null. Drafts and future scheduled posts are null too. */
export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  return (await getBlogPosts()).find((post) => post.slug === slug) ?? null;
}

function standaloneRenderer(): PageRenderer {
  const link = createLinker(config.publicBase, config.trailingSlash);
  return new PageRenderer({
    mermaid: config.mermaid,
    operation: null,
    rewriteHref: siteHrefRewriter(new Set(), link, {
      base: config.base,
      siteBase: config.siteBase,
      trailingSlash: config.trailingSlash,
    }),
    rewriteSrc: assetRewriter(config.siteBase),
    components: userComponents(siteComponentsModule),
  });
}

/**
 * Renders MDX (a post, or any MDX body with its frontmatter removed) to HTML
 * with the framework's kit and the site's `components`. `className` is added
 * to the `.fw-prose` wrapper.
 */
export async function renderContent(source: string | BlogPost, className?: string): Promise<RenderedContent> {
  const renderer = config.docs ? (await loadSite()).renderer() : standaloneRenderer();
  const html = await renderer.mdx(typeof source === 'string' ? source : source.content, {}, className);
  return {
    html,
    css: renderer.styles.css,
    interactive: needsKitScript(html),
    diagrams: html.includes('data-fw-mermaid'),
  };
}
