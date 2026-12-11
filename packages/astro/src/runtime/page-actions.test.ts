import { describe, expect, it } from 'vitest';
import { pageActionIcons, pageActionRows } from './page-actions';

const input = {
  pageUrl: 'https://docs.example.com/quickstart',
  markdownUrl: '/quickstart.md',
  mcpUrl: 'https://docs.example.com/api/mcp',
  mcpName: 'Example docs',
};

describe('pageActionRows', () => {
  it('lists the Markdown copy and every AI tool, websites then local tools', () => {
    const rows = pageActionRows(input);
    expect(rows.map((r) => `${r.group}:${r.id}`)).toEqual([
      'web:markdown',
      'web:chatgpt',
      'web:claude',
      'web:google',
      'local:cursor',
      'local:vscode',
      'local:opencode',
      'local:claude-code',
      'local:codex',
      'local:antigravity',
      'web:perplexity',
      'web:grok',
    ]);
    expect(rows[0]).toEqual({ id: 'markdown', label: 'View as Markdown', group: 'web', type: 'link', value: '/quickstart.md' });
  });

  it('writes commands with the prompt quoted once', () => {
    const claude = pageActionRows(input).find((r) => r.id === 'claude-code');
    expect(claude).toMatchObject({ type: 'command', value: 'claude "Read https://docs.example.com/quickstart and help me understand it"' });
  });

  it('installs the MCP server under its name', () => {
    const cursor = pageActionRows(input).find((r) => r.id === 'cursor');
    expect(cursor?.value).toMatch(/^cursor:\/\/anysphere\.cursor-deeplink\/mcp\/install\?name=Example%20docs&config=/);
  });

  it('leaves out the editors without an MCP server, and the Markdown row without .md copies', () => {
    const ids = pageActionRows({ ...input, mcpUrl: null, markdownUrl: null }).map((r) => r.id);
    expect(ids).not.toContain('cursor');
    expect(ids).not.toContain('vscode');
    expect(ids).not.toContain('markdown');
  });

  it('leaves what needs the page URL to the browser when it isn’t known', () => {
    const rows = pageActionRows({ ...input, pageUrl: null, mcpUrl: '/api/mcp' });
    expect(rows.find((r) => r.id === 'claude')?.value).toBeNull();
    expect(rows.find((r) => r.id === 'codex')?.value).toBeNull();
    expect(rows.find((r) => r.id === 'cursor')?.value).toBeNull();
    expect(rows.find((r) => r.id === 'markdown')?.value).toBe('/quickstart.md');
  });
});

describe('pageActionIcons', () => {
  it('draws a brand mark per tool and glyphs for the rest', () => {
    const icons = pageActionIcons();
    const rows = pageActionRows(input);
    for (const row of rows) expect(icons.row(row)).toMatch(/^<span class="fw-glyph"><svg[^>]*>/);
    expect(icons.copy).toContain('<svg');
    expect(icons.check).not.toBe(icons.copy);
  });
});
