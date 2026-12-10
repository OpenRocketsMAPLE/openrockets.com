(() => {
  const API = 'https://openrockets.com/api/auth/header-session';
  const AUTH_START = 'https://openrockets.com/auth/start';
  const ACCOUNT = 'https://myaccount.openrockets.com/';
  const FALLBACK_AVATAR = new URL('../merch/public/images/openrockets-hackerman-skull-dark.png', document.currentScript.src).href;
  function topUrl() {
    try {
      const href = window.top.location.href;
      return new URL(href).href;
    } catch {
      try { const ref = new URL(document.referrer); if (ref.protocol === 'https:' && ['openrockets.com','www.openrockets.com','maple.openrockets.com','opensource.openrockets.com'].includes(ref.hostname)) return ref.href; } catch {} return new URL(location.href).href;
    }
  }

  function signInUrl() {
    const url = new URL(AUTH_START);
    url.searchParams.set('return', topUrl());
    return url.href;
  }

  function accountControl() {
    const shell = document.createElement('span');
    shell.className = 'or-account-shell';
    shell.dataset.orAccountShell = 'true';

    const link = document.createElement('a');
    link.className = 'or-account-capsule';
    link.dataset.orAccountHeader = 'true';
    link.href = signInUrl();
    link.target = '_top';
    link.rel = 'nofollow';
    link.addEventListener('click', () => { if (link.dataset.signedIn !== 'true') link.href = signInUrl(); });
    link.setAttribute('aria-label', 'Sign in to OpenRockets');

    const label = document.createElement('span');
    label.className = 'or-account-label';
    label.textContent = 'Sign in';

    const avatar = document.createElement('img');
    avatar.className = 'or-account-avatar';
    avatar.src = FALLBACK_AVATAR;
    avatar.alt = '';
    avatar.width = 34;
    avatar.height = 34;
    avatar.decoding = 'async';
    avatar.referrerPolicy = 'no-referrer';
    avatar.addEventListener('error', () => { if (avatar.src !== FALLBACK_AVATAR) avatar.src = FALLBACK_AVATAR; });

    link.append(label, avatar);
    shell.append(link);
    return shell;
  }

  function install() {
    const header = document.querySelector('header#main-header,header#site-header,.merch-site-header');
    if (!header) return;

    // The shared account controller must never create, move, or float
    // community/Discord controls. Existing page links remain untouched.
    document.querySelectorAll('.or-community-floating,.or-header-chat-injected').forEach(node => {
      if (node.dataset.orInjectedFloating === 'true') node.remove();
      else node.classList.remove('or-community-floating');
    });

    const existingAccount = document.querySelector('[data-or-account-header]');
    if (existingAccount) return;
    if (header.querySelector('[data-or-account-shell]')) return;

    const account = accountControl();
    const merchActions = header.querySelector('.merch-store-actions') || header.querySelector('#cart-link')?.parentElement;
    if (merchActions) merchActions.append(account);
  }

  function renderSignedOut(control) {
    const label = control.querySelector('.or-account-label');
    const avatar = control.querySelector('.or-account-avatar');
    if (label) label.textContent = 'Sign in';
    if (avatar) avatar.src = FALLBACK_AVATAR;
    control.dataset.signedIn = 'false';
    control.href = signInUrl();
    control.setAttribute('aria-label', 'Sign in to OpenRockets');
  }

  function renderSignedIn(control, user) {
    const label = control.querySelector('.or-account-label');
    const avatar = control.querySelector('.or-account-avatar');
    const first = String(user.first_name || user.display_name || user.username || 'there').trim().split(/\s+/)[0].slice(0, 32);
    if (label) label.textContent = 'Hi ' + first + '!';
    if (avatar) avatar.src = user.has_account_avatar && user.avatar_url ? user.avatar_url : FALLBACK_AVATAR;
    control.dataset.signedIn = 'true';
    control.href = ACCOUNT;
    control.setAttribute('aria-label', 'Open your OpenRockets account');
  }

  async function hydrate(generation) {
    const control = document.querySelector('[data-or-account-header]');
    if (!control) return false;
    try {
      const response = await fetch(API, {
        method: 'GET',
        credentials: 'include',
        mode: 'cors',
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) return false;
      const payload = await response.json();
      if (generation !== authRefreshGeneration) return false;
      const user = payload && payload.user;
      if (!user) {
        renderSignedOut(control);
        return false;
      }
      renderSignedIn(control, user);
      return true;
    } catch {
      return false;
    }
  }

  let authRefreshGeneration = 0;
  function refreshAuthState() {
    const generation = ++authRefreshGeneration;
    [0, 250, 1000].forEach(delay => {
      setTimeout(() => {
        if (generation === authRefreshGeneration) hydrate(generation);
      }, delay);
    });
  }

  function boot() {
    install();
    refreshAuthState();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

  addEventListener('pageshow', () => {
    install();
    refreshAuthState();
  });
  addEventListener('focus', refreshAuthState);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshAuthState();
  });
})();