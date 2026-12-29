export function trapDialogTab(
  event: KeyboardEvent,
  container: HTMLElement | null,
): boolean {
  if (event.key !== "Tab" || !container) return false;

  const focusable = container.querySelectorAll<HTMLElement>(
    'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
  );
  const first = focusable.item(0);
  const last = focusable.item(focusable.length - 1);
  if (!first || !last) {
    event.preventDefault();
    return true;
  }

  if (!container.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
    return true;
  }

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
    return true;
  }

  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
    return true;
  }

  return false;
}

export function originatedInsideOpenNativeDialog(event: KeyboardEvent): boolean {
  return event.target instanceof Element && event.target.closest('dialog[open]') !== null;
}
