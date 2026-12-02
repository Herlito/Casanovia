export function printElementById(id: string, title?: string) {
  if (title && typeof document !== 'undefined') {
    const originalTitle = document.title;
    document.title = title;
    window.print();
    setTimeout(() => { document.title = originalTitle; }, 500);
    return;
  }
  window.print();
}

