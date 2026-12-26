(() => {
  'use strict';
  const route = location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  if (!['/merch','/team','/our-communities'].includes(route)) return;
  const anchor = document.getElementById('page-advertisement');
  if (!anchor || document.querySelector('.or-aligned-ad-row')) return;
  document.body.dataset.orAlignedAds = 'true';

  // Keep the authored ad location and remove only redundant injected ad
  // placeholders. The catalogue, team list and community links stay untouched.
  const row = document.createElement('section');
  row.className = 'or-aligned-ad-row';
  row.setAttribute('aria-label', 'Advertisements');
  const slots = Array.from({length: 3}, (_, i) => {
    const slot = document.createElement('aside');
    slot.className = 'or-ad-wrapper or-aligned-ad-slot';
    slot.id = 'page-advertisement-' + (i + 1);
    slot.setAttribute('data-openrockets-ad', '');
    slot.setAttribute('aria-label', 'Advertisement');
    slot.hidden = true;
    row.append(slot);
    return slot;
  });
  anchor.replaceWith(row);
  for (const slot of document.querySelectorAll('[data-openrockets-ad]')) {
    if (row.contains(slot)) continue;
    const mount = slot.closest('.or-ad-mount');
    if (mount && mount.querySelectorAll('[data-openrockets-ad]').length === 1) mount.remove();
    else slot.remove();
  }
  // Remove empty Worker-created ad-only wrappers, not actual content.
  for (const wrapper of document.querySelectorAll('.or-compact-ad-banners,.or-compact-ad-units,.or-compact-route-ad-footer,.or-ad-tail')) {
    if (!wrapper.querySelector('[data-openrockets-ad]') && !wrapper.textContent.trim()) wrapper.remove();
  }
  // An older Worker placed communities inside a grid to reserve 160px
  // sidebars. With those ad mounts removed, restore its original child.
  for (const layout of document.querySelectorAll('.or-community-ad-layout')) {
    if (layout.children.length === 1 && layout.firstElementChild.matches('.communities-shell')) {
      layout.replaceWith(layout.firstElementChild);
    }
  }
  // The shared, existing OpenRockets Ads renderer fills these three slots.
  // Add the same persistent disclosure label used on the homepage, whether
  // it renders an image creative or a magazine article. Reapply on rotation.
  const addLabel = slot => {
    const content = slot.querySelector('.or-ad-container,.or-promo-frame');
    const toggle = content?.querySelector('.or-ad-badge-toggle');
    if (!content || !toggle) return;
    const image=content.querySelector('.or-ad-image,.or-promo-thumbnail');
    if(image)image.loading='eager';
    if(content.querySelector('.or-home-ad-label')) return;
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'or-home-ad-label';
    label.textContent = 'Advertisement';
    label.setAttribute('aria-label', 'Advertisement: why am I seeing this?');
    label.addEventListener('click', () => toggle.click());
    content.prepend(label);
  };
  slots.forEach(slot => {
    new MutationObserver(() => addLabel(slot)).observe(slot, {childList:true});
    addLabel(slot);
  });
  // Load the common renderer only after the new slots exist. A distinct
  // version is deliberate: older Worker HTML rewriting pins the prior URL.
  const renderer=document.createElement('script');
  renderer.src=new URL('./openrockets-ads.js?v=aligned-20261226-r2',document.currentScript.src).href;
  renderer.async=false;
  document.head.append(renderer);
})();
