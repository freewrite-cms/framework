/**
 * @inkform/astro — serves an Inkform content folder from any Astro 7 site.
 *
 *   // astro.config.ts
 *   import inkform from '@inkform/astro';
 *   export default defineConfig({ integrations: [inkform({ base: '/docs' })] });
 *
 * Adds prerendered routes under `base` only: docs pages from docs.json + MDX,
 * the API Reference from the OpenAPI tab, blog and changelog when those
 * folders have entries, every page as Markdown (`<path>.md`), llms.txt /
 * llms-full.txt, and, when asked, sitemap.xml and robots.txt. After
 * `astro build` it indexes the docs pages with Pagefind.
 *
 * With `docs: false` it adds no routes: the site lists and renders blog posts
 * in its own pages through `@inkform/astro/blog` and the `Content` component.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import {
  docsRoutePattern,
  InkformOptionsError,
  needsReactJsx,
  resolveOptions,
  type InkformOptions,
  type ResolvedOptions,
} from './options';
import { buildSearchIndex } from './search-index';
import { inkformVitePlugin } from './vite-plugin';

export type { InkformOptions, PageActionsOptions, ResolvedOptions } from './options';
export type { HeadOperation, HeadProps } from './runtime/head';

const PACKAGE = '@inkform/astro';
const here = path.dirname(fileURLToPath(import.meta.url));
const srcFile = (...parts: string[]) => path.join(here, ...parts);

function themeFile(theme: string): string | null {
  if (theme === 'plain') return null;
  if (theme === 'galley') return srcFile('themes', 'galley.css');
  return theme;
}

export default function inkform(options: InkformOptions = {}): AstroIntegration {
  let resolved: ResolvedOptions;

  return {
    name: PACKAGE,
    hooks: {
      'astro:config:setup': ({ config, command, injectRoute, updateConfig, logger }) => {
        resolved = resolveOptions(options, {
          root: fileURLToPath(config.root),
          siteBase: config.base,
          trailingSlash: config.trailingSlash,
          csp: Boolean(config.security?.csp),
          cspAlgorithm: typeof config.security?.csp === 'object' ? config.security.csp.algorithm : undefined,
          site: config.site,
        });

        const docsJson = path.join(resolved.contentRoot, 'docs', 'docs.json');
        if (
          resolved.docs &&
          !existsSync(docsJson) &&
          !existsSync(path.join(resolved.contentRoot, 'docs', 'freewrite.json'))
        ) {
          throw new InkformOptionsError(
            `${PACKAGE}: no docs.json at ${docsJson}. Set the \`contentRoot\` option to the folder that holds docs/docs.json.`,
          );
        }
        const css = [themeFile(resolved.theme), ...resolved.customCss].filter((f): f is string => f !== null);
        for (const file of css) {
          if (!existsSync(file)) throw new InkformOptionsError(`${PACKAGE}: CSS file not found: ${file}`);
        }
        if (resolved.components && !existsSync(resolved.components)) {
          throw new InkformOptionsError(`${PACKAGE}: the \`components\` module was not found: ${resolved.components}`);
        }
        if (resolved.head && !existsSync(resolved.head)) {
          throw new InkformOptionsError(`${PACKAGE}: the \`head\` component was not found: ${resolved.head}`);
        }

        // Without docs the site renders posts in its own pages (see ./blog.ts),
        // so nothing is mounted.
        if (resolved.docs) {
          injectRoute({
            pattern: docsRoutePattern(resolved.base),
            entrypoint: srcFile('routes', 'page.astro'),
            prerender: true,
          });
        }
        const file = (pattern: string, entrypoint: string) =>
          injectRoute({ pattern: `${resolved.base}/${pattern}`, entrypoint: srcFile('routes', entrypoint), prerender: true });
        if (resolved.markdown) file('[...slug].md', 'markdown.ts');
        if (resolved.sitemap) file('sitemap.xml', 'sitemap.xml.ts');
        if (resolved.robotsTxt) file('robots.txt', 'robots.txt.ts');
        if (resolved.llmsTxt) {
          file('llms.txt', 'llms.txt.ts');
          file('llms-full.txt', 'llms-full.txt.ts');
        }

        const viteOxc = config.vite?.oxc;
        const reactJsx = needsReactJsx(resolved.components, config.integrations, viteOxc ? viteOxc.jsx : undefined);

        updateConfig({
          vite: {
            plugins: [
              inkformVitePlugin({
                options: resolved,
                css,
                mermaidClient: srcFile('client', 'mermaid.ts'),
                headComponent: srcFile('components', 'Head.astro'),
              }),
            ],
            // A JSX components module in a site with no UI integration: compile
            // its JSX for React, which renders it at build time.
            ...(reactJsx ? { oxc: { jsx: { runtime: 'automatic' as const, importSource: 'react' } } } : {}),
            // Both packages ship TypeScript source for Vite to compile.
            ssr: { noExternal: ['@inkform/framework', PACKAGE] },
            // In dev, prebundle what the diagram script loads on demand, so
            // the first page with a diagram doesn't trigger a re-optimize.
            ...(command === 'dev' && resolved.mermaid
              ? { optimizeDeps: { include: [`${PACKAGE} > @panzoom/panzoom`, 'mermaid'] } }
              : {}),
          },
        });

        logger.debug(
          resolved.docs
            ? `docs at ${resolved.base || '/'} from ${resolved.contentRoot}`
            : `no docs routes; blog and MDX from ${resolved.contentRoot}`,
        );
      },

      'astro:build:done': async ({ dir, logger }) => {
        if (!resolved?.search) return;
        const result = await buildSearchIndex({
          outDir: fileURLToPath(dir),
          base: resolved.base,
          publicBase: resolved.publicBase,
          trailingSlash: resolved.trailingSlash,
        });
        if (result.pages === 0) {
          logger.warn('No docs pages found in the build output, so there is no search index.');
        } else {
          logger.info(`Search: indexed ${result.pages} pages into ${path.relative(process.cwd(), result.outputPath)}`);
        }
      },
    },
  };
}
