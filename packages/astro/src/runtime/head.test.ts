import { describe, expect, it } from 'vitest';
import { absoluteUrl, documentTitle, headProps, markdownHref, plainDescription, type HeadInput } from './head';
import { createLinker } from './routes';

describe('documentTitle', () => {
  it('puts the page title in the template, or after the site name by default', () => {
    expect(documentTitle('Quickstart', 'Plants', null)).toBe('Quickstart · Plants');
    expect(documentTitle('Quickstart', 'Plants', '%s | Plants docs')).toBe('Quickstart | Plants docs');
  });

  it('is the name alone for an empty title or the name itself', () => {
    expect(documentTitle('', 'Plants', '%s | Plants docs')).toBe('Plants');
    expect(documentTitle('Plants', 'Plants', null)).toBe('Plants');
  });
});

describe('plainDescription', () => {
  it('keeps the first paragraph, as one line of text', () => {
    expect(plainDescription('The **Plants** API: see [the guide](/guide) and `GET /plants`.\n\n## Auth\n\nUse a key.')).toBe(
      'The Plants API: see the guide and GET /plants.',
    );
    expect(plainDescription('Line one\nline _two_.')).toBe('Line one line two.');
  });

  it('keeps snake_case words and what is inside code', () => {
    expect(plainDescription('Set `max_*_count` and page_size.')).toBe('Set max_*_count and page_size.');
  });

  it('skips a leading code block and drops tags', () => {
    expect(plainDescription('```bash\ncurl x\n```\n\nCall it.<br>Done')).toBe('Call it.Done');
  });

  it('is null for nothing', () => {
    expect(plainDescription(undefined)).toBeNull();
    expect(plainDescription('  ')).toBeNull();
  });
});

describe('URLs', () => {
  it('puts a link on the docs origin', () => {
    expect(absoluteUrl('https://docs.example.com', '/quickstart')).toBe('https://docs.example.com/quickstart');
    expect(absoluteUrl('https://docs.example.com', '/')).toBe('https://docs.example.com/');
    expect(absoluteUrl(null, '/quickstart')).toBeNull();
  });

  it('writes the Markdown copy next to the page, whatever the trailing slash', () => {
    expect(markdownHref(createLinker('/docs', 'ignore'), 'quickstart')).toBe('/docs/quickstart.md');
    expect(markdownHref(createLinker('/docs', 'always'), 'quickstart')).toBe('/docs/quickstart.md');
    expect(markdownHref(createLinker('/docs', 'always'), '')).toBe('/docs/index.md');
    expect(markdownHref(createLinker('', 'never'), '')).toBe('/index.md');
  });
});

describe('headProps', () => {
  const input: HeadInput = {
    title: 'Quickstart',
    description: 'Start here.',
    kind: 'doc',
    path: 'quickstart',
    siteName: 'Plants',
    site: 'https://docs.example.com',
    titleTemplate: '%s · Plants docs',
    markdown: true,
    favicon: '/favicon.svg',
    link: createLinker('', 'ignore'),
  };

  it('has the canonical URL and the Markdown copy on the docs origin', () => {
    expect(headProps(input)).toEqual({
      title: 'Quickstart',
      documentTitle: 'Quickstart · Plants docs',
      description: 'Start here.',
      kind: 'doc',
      path: 'quickstart',
      href: '/quickstart',
      canonical: 'https://docs.example.com/quickstart',
      markdownUrl: 'https://docs.example.com/quickstart.md',
      operation: null,
      siteName: 'Plants',
      site: 'https://docs.example.com',
      favicon: '/favicon.svg',
    });
  });

  it('has relative URLs without a site, and no Markdown copy where there is none', () => {
    const props = headProps({ ...input, site: null, link: createLinker('/docs', 'ignore') });
    expect(props).toMatchObject({ href: '/docs/quickstart', canonical: null, markdownUrl: '/docs/quickstart.md' });
    expect(headProps({ ...input, kind: 'changelog', path: 'changelog' }).markdownUrl).toBeNull();
    expect(headProps({ ...input, kind: 'api-index', path: 'api-reference' }).markdownUrl).toBeNull();
    expect(headProps({ ...input, markdown: false }).markdownUrl).toBeNull();
  });
});
