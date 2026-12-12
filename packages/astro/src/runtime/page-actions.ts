/**
 * The rows of a docs page's "Open" menu, and the icons the page actions
 * draw, from @inkform/framework's AI-tool registry, brand marks and glyphs:
 * the same tools, labels and order as the framework's <PageActions>. The
 * menu is rendered at build time (../components/PageActions.astro); the
 * browser gets HTML and ../client/page-actions.ts, no React.
 */

import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { defaultAiToolIcons } from '@inkform/framework/ai-tool-icons';
import { AI_TOOLS, buildAiToolAction, type AiToolId } from '@inkform/framework/ai-tools';
import { CheckGlyph, CopyGlyph, ExternalGlyph, TextGlyph } from '@inkform/framework/glyphs';

export interface PageActionRow {
  /** `markdown`, or the tool's `AiToolId`. */
  id: string;
  label: string;
  /** Websites go in the menu's first column, local tools (editors, CLIs) in the second. */
  group: 'web' | 'local';
  type: 'link' | 'command';
  /**
   * The link or command, or null when it needs the page's absolute URL and
   * `site` isn't known: the browser fills it in from `location`.
   */
  value: string | null;
}

export interface PageActionsInput {
  /** The page's absolute URL, or null without `site`. */
  pageUrl: string | null;
  /** The page's Markdown copy, or null when the `markdown` option is off. */
  markdownUrl: string | null;
  /** The docs' MCP server: absolute, or from the site root when `site` isn't known. Null leaves out the editor installs. */
  mcpUrl: string | null;
  /** The name editors install the MCP server under. */
  mcpName: string;
}

const isAbsolute = (url: string) => /^https?:\/\//i.test(url);

/** "View as Markdown", then every tool of the registry the inputs allow. */
export function pageActionRows({ pageUrl, markdownUrl, mcpUrl, mcpName }: PageActionsInput): PageActionRow[] {
  const rows: PageActionRow[] = [];
  if (markdownUrl) rows.push({ id: 'markdown', label: 'View as Markdown', group: 'web', type: 'link', value: markdownUrl });
  for (const tool of AI_TOOLS) {
    if (tool.kind === 'mcp' && !mcpUrl) continue;
    const action = buildAiToolAction(tool, {
      pageUrl: pageUrl ?? undefined,
      mcpUrl: mcpUrl && isAbsolute(mcpUrl) ? mcpUrl : undefined,
      siteName: mcpName,
    });
    rows.push({
      id: tool.id,
      label: tool.label,
      group: tool.kind === 'prompt' ? 'web' : 'local',
      type: tool.kind === 'command' ? 'command' : 'link',
      value: action ? (action.type === 'link' ? action.href : action.command) : null,
    });
  }
  return rows;
}

/** A glyph's markup, in a `fw-glyph` span the page actions' CSS shows and hides. */
function glyph(node: ReactNode): string {
  return renderToStaticMarkup(createElement('span', { className: 'fw-glyph' }, node));
}

export interface PageActionIcons {
  copy: string;
  check: string;
  /** The icon for one menu row. */
  row: (row: PageActionRow) => string;
}

export function pageActionIcons(): PageActionIcons {
  const fallback = { link: glyph(createElement(ExternalGlyph)), command: glyph(createElement(CopyGlyph)) };
  const text = glyph(createElement(TextGlyph));
  return {
    copy: glyph(createElement(CopyGlyph)),
    check: glyph(createElement(CheckGlyph)),
    row: (row) => {
      if (row.id === 'markdown') return text;
      const brand = defaultAiToolIcons[row.id as AiToolId];
      return brand ? glyph(brand) : fallback[row.type];
    },
  };
}
