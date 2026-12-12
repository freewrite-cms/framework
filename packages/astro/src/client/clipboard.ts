/** Clipboard writes for the page actions and code copy buttons. */

/** Copies `text`; falls back to a hidden textarea where the async clipboard isn't allowed (an insecure origin, an iframe). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

export const COPIED_MS = 1500;

const timers = new WeakMap<HTMLElement, number>();
const labels = new WeakMap<HTMLElement, string>();

/**
 * Shows `done` in `label` and sets `data-copied` on `el` for a moment (the
 * CSS swaps in a check glyph), then puts the label back.
 */
export function flashCopied(el: HTMLElement, label: HTMLElement | null, done: string): void {
  if (label && !labels.has(label)) labels.set(label, label.textContent ?? '');
  if (label) label.textContent = done;
  el.dataset.copied = 'true';
  window.clearTimeout(timers.get(el));
  timers.set(
    el,
    window.setTimeout(() => {
      if (label) label.textContent = labels.get(label) ?? '';
      el.dataset.copied = 'false';
    }, COPIED_MS),
  );
}
