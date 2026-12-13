// Retained as a compatibility asset for older cached pages. All sponsor credits are global.
(() => {
  for (const row of document.querySelectorAll('[data-migadu-sponsor], [data-leafcloud-sponsor]')) {
    row.hidden = false;
    row.removeAttribute('aria-hidden');
  }
})();
