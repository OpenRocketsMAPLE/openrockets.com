(() => {
  const overlay = document.getElementById('petition-modal-overlay');
  const close = document.getElementById('petition-modal-close');
  if (!overlay || !close || overlay.dataset.orTopLayerReady) return;
  overlay.dataset.orTopLayerReady = '1';
  const native = typeof overlay.showModal === 'function';
  function sync() {
    const active = overlay.classList.contains('is-open') &&
      overlay.getAttribute('aria-hidden') !== 'true' && !overlay.hidden;
    if (!native) return;
    if (active && !overlay.open) {
      try { overlay.showModal(); } catch (_) { /* CSS stacking fallback */ }
    } else if (!active && overlay.open) {
      overlay.close();
    }
  }
  overlay.addEventListener('cancel', event => {
    event.preventDefault();
    close.click();
  });
  new MutationObserver(sync).observe(overlay, {
    attributes: true, attributeFilter: ['class', 'aria-hidden', 'hidden']
  });
  sync();
  window.addEventListener('pageshow', sync);
})();