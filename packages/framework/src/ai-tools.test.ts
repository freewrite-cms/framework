import { describe, expect, it } from 'vitest';
import { AI_TOOLS, buildAiToolAction, buildCommand, escapeDoubleQuoted, type AiToolId, type CommandTool } from './ai-tools';

const tool = (id: AiToolId) => {
  const found = AI_TOOLS.find((t) => t.id === id);
  if (!found) throw new Error(`no tool ${id}`);
  return found;
};

const PAGE = 'https://docs.example.com/quickstart';

describe('command tools', () => {
  it('quote the prompt once', () => {
    expect(buildAiToolAction(tool('claude-code'), { pageUrl: PAGE })).toEqual({
      type: 'command',
      command: 'claude "Read https://docs.example.com/quickstart and help me understand it"',
    });
    expect(buildAiToolAction(tool('opencode'), { pageUrl: PAGE })).toEqual({
      type: 'command',
      command: 'opencode run "Read https://docs.example.com/quickstart and help me understand it"',
    });
    expect(buildAiToolAction(tool('codex'), { pageUrl: PAGE })).toMatchObject({ command: expect.stringMatching(/^codex exec "Read [^"]+"$/) });
    expect(buildAiToolAction(tool('antigravity'), { pageUrl: PAGE })).toMatchObject({ command: expect.stringMatching(/^agy -p "Read [^"]+"$/) });
  });

  it('escape what a shell would expand inside double quotes', () => {
    expect(escapeDoubleQuoted('a "b" $HOME `id` \\n')).toBe('a \\"b\\" \\$HOME \\`id\\` \\\\n');
    const command = buildCommand(tool('claude-code') as CommandTool, 'https://x.dev/a?b=$c');
    expect(command).toBe('claude "Read https://x.dev/a?b=\\$c and help me understand it"');
  });

  it('need a page URL', () => {
    expect(buildAiToolAction(tool('claude-code'), {})).toBeNull();
  });
});

describe('prompt and MCP tools', () => {
  it('put the prompt in the query', () => {
    const action = buildAiToolAction(tool('claude'), { pageUrl: PAGE });
    expect(action?.type).toBe('link');
    const url = new URL(action?.type === 'link' ? action.href : '');
    expect(url.origin + url.pathname).toBe('https://claude.ai/new');
    expect(url.searchParams.get('q')).toBe(`Read ${PAGE} and help me understand it`);
  });

  it('install the MCP server only when there is one', () => {
    expect(buildAiToolAction(tool('cursor'), { pageUrl: PAGE })).toBeNull();
    const action = buildAiToolAction(tool('vscode'), { mcpUrl: 'https://docs.example.com/api/mcp', siteName: 'Example docs' });
    expect(action).toEqual({
      type: 'link',
      href: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: 'Example docs', type: 'http', url: 'https://docs.example.com/api/mcp' }))}`,
    });
  });
});
