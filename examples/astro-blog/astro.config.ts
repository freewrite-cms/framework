import inkform from '@inkform/astro';
import { defineConfig } from 'astro/config';

// A plain static site with its own pages and layout. Inkform adds no routes
// here (docs: false); the site lists posts with @inkform/astro/blog and
// renders each body with the Content component.
export default defineConfig({
  site: 'https://blog.example.com',
  integrations: [
    inkform({
      docs: false,
      contentRoot: './content',
      // Maps the site's palette onto the framework's --fw-* tokens.
      customCss: ['./src/styles/prose.css'],
    }),
  ],
});
