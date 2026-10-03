/**
 * Senin Markan Accessibility Helpers
 * WAI-ARIA and keyboard navigation utilities for demo components.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Traps keyboard focus within the given container.
 * Returns an unbind cleanup function.
 */
export function trapFocus(container: HTMLElement): () => void {
  const previousActiveElement = document.activeElement as HTMLElement | null;

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Tab') return;

    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    ).filter((el) => el.offsetParent !== null);

    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  container.addEventListener('keydown', handleKeyDown);

  // Focus the first focusable element inside the container
  const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
  if (firstFocusable) {
    firstFocusable.focus();
  }

  return () => {
    container.removeEventListener('keydown', handleKeyDown);
    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
      previousActiveElement.focus();
    }
  };
}

/**
 * Announces a dynamic message to screen readers via an in-memory ARIA live region.
 */
export function announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
  if (typeof document === 'undefined') return;

  const id = `sm-live-announcer-${priority}`;
  let liveEl = document.getElementById(id);

  if (!liveEl) {
    liveEl = document.createElement('div');
    liveEl.id = id;
    liveEl.setAttribute('aria-live', priority);
    liveEl.setAttribute('aria-atomic', 'true');
    liveEl.className = 'sr-only';
    // Style as visually hidden off-screen
    Object.assign(liveEl.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });
    document.body.appendChild(liveEl);
  }

  // Clear and update to force screen reader announcement
  liveEl.textContent = '';
  setTimeout(() => {
    if (liveEl) liveEl.textContent = message;
  }, 50);
}

/**
 * Sets aria-expanded and handles accessible button states.
 */
export function setAriaExpanded(element: HTMLElement, expanded: boolean): void {
  element.setAttribute('aria-expanded', String(expanded));
}

/**
 * Sets aria-selected on single-select or multi-select lists.
 */
export function setAriaSelected(element: HTMLElement, selected: boolean): void {
  element.setAttribute('aria-selected', String(selected));
}
