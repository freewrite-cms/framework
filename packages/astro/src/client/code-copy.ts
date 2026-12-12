/**
 * A Copy button on every code block in a docs page's content (`.fw-prose
 * pre`), from the `codeCopy` option. The button goes in a `.fw-code` wrapper
 * around the <pre>, so it stays put while the code scrolls sideways. Code
 * blocks inside an element with `data-fw-no-copy` (a component with its own
 * copy button) and Mermaid sources are left alone.
 */

import { COPIED_MS, copyText, flashCopied } from './clipboard';

/**
 * A code block's text. rehype-pretty-code writes an empty line as a line
 * holding one space, so blank lines are emptied again before copying.
 */
export function codeText(pre: Element): string {
  return (pre.textContent ?? '').replace(/^[ \t]+$/gm, '').replace(/\n$/, '');
}

export function initCodeCopy(root: ParentNode = document): void {
  for (const pre of root.querySelectorAll<HTMLPreElement>('.fw-prose pre')) {
    if (pre.closest('.fw-code, [data-fw-no-copy], [data-fw-mermaid]')) continue;
    const wrap = document.createElement('div');
    wrap.className = 'fw-code';
    pre.before(wrap);
    wrap.append(pre);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fw-code-copy';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code');
    button.addEventListener('click', async () => {
      if (!(await copyText(codeText(pre)))) return;
      flashCopied(button, button, 'Copied');
      button.setAttribute('aria-label', 'Copied');
      window.setTimeout(() => button.setAttribute('aria-label', 'Copy code'), COPIED_MS);
    });
    wrap.append(button);
  }
}
