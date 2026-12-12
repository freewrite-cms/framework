/**
 * The page actions under a doc page's title (../components/PageActions.astro):
 *
 * - "Copy Markdown" fetches the page's `.md` copy once and copies it.
 * - "Open" opens and closes its menu: on click, Escape (focus goes back to
 *   the button) or a click outside.
 * - A command row copies its command.
 * - Rows rendered without a link or command, because the `site` option
 *   isn't set and the build didn't know the page's absolute URL, get them
 *   here from `location`, through the framework's AI-tool registry.
 */

import { AI_TOOLS, buildAiToolAction } from '@inkform/framework/ai-tools';
import { copyText, flashCopied } from './clipboard';

const markdownCache = new Map<string, Promise<string>>();

function fetchMarkdown(url: string): Promise<string> {
  let request = markdownCache.get(url);
  if (!request) {
    request = fetch(url).then((res) => (res.ok ? res.text() : Promise.reject(new Error(`${res.status} ${url}`))));
    markdownCache.set(url, request);
    request.catch(() => markdownCache.delete(url)); // a failed fetch is tried again on the next click
  }
  return request;
}

/** Links and commands the build couldn't write without the page's absolute URL. */
function fillRows(row: HTMLElement): void {
  const pending = [...row.querySelectorAll<HTMLElement>('[data-fw-ai-tool]')].filter(
    (el) => !el.hasAttribute('href') && !el.hasAttribute('data-fw-command'),
  );
  if (pending.length === 0) return;
  const mcp = row.dataset.fwMcpUrl;
  const options = {
    pageUrl: `${location.origin}${location.pathname}`,
    mcpUrl: mcp ? new URL(mcp, location.origin).href : undefined,
    siteName: row.dataset.fwMcpName,
  };
  for (const el of pending) {
    const tool = AI_TOOLS.find((t) => t.id === el.dataset.fwAiTool);
    const action = tool ? buildAiToolAction(tool, options) : null;
    if (action?.type === 'link') el.setAttribute('href', action.href);
    else if (action?.type === 'command') el.dataset.fwCommand = action.command;
    else el.remove();
  }
}

function wireCopyMarkdown(row: HTMLElement): void {
  const button = row.querySelector<HTMLButtonElement>('[data-fw-copy-markdown]');
  if (!button) return;
  button.addEventListener('click', async () => {
    try {
      if (await copyText(await fetchMarkdown(button.dataset.fwCopyMarkdown ?? ''))) {
        flashCopied(button, button.querySelector('.fw-page-action-label-active'), 'Copied Markdown');
      }
    } catch {
      // Nothing to copy; the button stays as it is.
    }
  });
}

function wireMenu(row: HTMLElement): void {
  const group = row.querySelector<HTMLElement>('[data-fw-open-menu]');
  const trigger = group?.querySelector<HTMLButtonElement>(':scope > button');
  const menu = group?.querySelector<HTMLElement>('.fw-page-action-menu');
  if (!group || !trigger || !menu) return;

  const setOpen = (open: boolean) => {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    trigger.classList.toggle('fw-page-action--open', open);
  };
  trigger.addEventListener('click', () => setOpen(menu.hidden));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return;
    setOpen(false);
    trigger.focus();
  });
  document.addEventListener('mousedown', (event) => {
    if (!menu.hidden && event.target instanceof Node && !group.contains(event.target)) setOpen(false);
  });
  menu.addEventListener('click', async (event) => {
    const item = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-fw-command]') : null;
    if (item && (await copyText(item.dataset.fwCommand ?? ''))) {
      flashCopied(item, item.querySelector('.fw-page-action-menu-label'), 'Copied command');
    }
  });
}

export function initPageActions(root: ParentNode = document): void {
  for (const row of root.querySelectorAll<HTMLElement>('[data-fw-page-actions]')) {
    if (row.dataset.fwReady !== undefined) continue;
    row.dataset.fwReady = '';
    fillRows(row);
    wireCopyMarkdown(row);
    wireMenu(row);
  }
}
