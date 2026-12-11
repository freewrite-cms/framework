/** `<base>/sitemap.xml`: every docs page on `site` (the `sitemap` option). */
import type { APIRoute } from 'astro';
import config from 'virtual:@inkform/astro/config';
import { sitemapXml } from '../runtime/files';
import { loadSite } from '../runtime/site';

export const prerender = true;

export const GET: APIRoute = async () => {
  const site = await loadSite();
  if (!config.site) throw new Error('[@inkform/astro] `sitemap` needs `site`.');
  return new Response(sitemapXml(site.routes, site.link, config.site), {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
};
