/// <reference path="./virtual.d.ts" />
/**
 * @inkform/astro/blog — Inkform's blog in a site's own pages.
 *
 *   ---
 *   // src/pages/blog/[slug].astro
 *   import { getBlogPosts } from '@inkform/astro/blog';
 *   import Content from '@inkform/astro/components/Content.astro';
 *
 *   export async function getStaticPaths() {
 *     return (await getBlogPosts()).map((post) => ({ params: { slug: post.slug }, props: { post } }));
 *   }
 *   const { post } = Astro.props;
 *   ---
 *   <MyLayout title={post.title}><h1>{post.title}</h1><Content post={post} /></MyLayout>
 *
 * Works with docs on or off; with `docs: false` it is the whole integration.
 * Runs at build time (or on the server), never in the browser.
 */

export { getBlogPosts, getBlogPost, renderContent, needsKitScript, type RenderedContent } from './runtime/blog';
export type { BlogPost } from '@inkform/framework/content';
