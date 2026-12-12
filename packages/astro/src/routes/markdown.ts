/**
 * `<base>/<path>.md`: every page's Markdown copy, for coding agents and the
 * page actions' "Copy Markdown" (see ../runtime/files.ts for the list).
 * Doc pages, blog posts and changelog entries go through the framework's
 * `buildMarkdownPage()`, the same output as the Next.js themes' `.md` route;
 * operations are found by method and path, so a spec without `operationId`s
 * gets them too.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { stripLeadingH1 } from '@inkform/framework/content';
import { buildMarkdownPage } from '@inkform/framework/markdown';
import { findOperation } from '@inkform/framework/openapi';
import { renderOperationMarkdown } from '@inkform/framework/openapi-engine/markdown';
import { markdownPages, type MarkdownPage } from '../runtime/files';
import { ContentError, loadSite, type Site } from '../runtime/site';

export const prerender = true;

export const getStaticPaths = (async () => {
  const site = await loadSite();
  return markdownPages(site.routes, site.changelog.map((e) => e.slug)).map((page) => ({ params: { slug: page.path }, props: { page } }));
}) satisfies GetStaticPaths;

function operationMarkdown(site: Site, operationId: string): string | null {
  const api = site.api;
  const operation = api ? findOperation(api.model, operationId) : null;
  if (!api || !operation) return null;
  const location = { path: operation.path, method: operation.method.toLowerCase() } as Parameters<typeof renderOperationMarkdown>[1];
  const body = renderOperationMarkdown(api.document, location);
  if (!body) return null;
  return `# ${api.model.info.title || api.tab.tab}\n\n${stripLeadingH1(body).trim()}\n`;
}

async function markdownFor(site: Site, page: MarkdownPage): Promise<string | null> {
  if (page.kind === 'api-operation') return operationMarkdown(site, page.operationId);
  return buildMarkdownPage(page.path, { apiBasePath: site.api?.slug });
}

export const GET: APIRoute = async ({ props }) => {
  const site = await loadSite();
  const page = (props as { page: MarkdownPage }).page;
  const markdown = await markdownFor(site, page);
  if (markdown === null) throw new ContentError(`No Markdown for "${page.path}.md": the page is listed, but its content couldn't be read.`);
  return new Response(markdown, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
};
