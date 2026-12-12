/** `<base>/robots.txt` (the `robotsTxt` option), naming the sitemap when `sitemap` is on. */
import type { APIRoute } from 'astro';
import config from 'virtual:@inkform/astro/config';
import { robotsTxt, sitemapUrl } from '../runtime/files';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(
    robotsTxt({
      disallow: config.robotsTxt?.disallow ?? [],
      sitemap: config.sitemap && config.site ? sitemapUrl(config.site, config.publicBase) : null,
    }),
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
