(() => {
  const API = 'https://openrockets.com/api/auth/header-session';
  const AUTH_START = 'https://openrockets.com/auth/start';
  const ACCOUNT = 'https://myaccount.openrockets.com/';
  const COMMUNITIES = 'https://openrockets.com/our-communities/';
  const FALLBACK_AVATAR = new URL('../merch/public/images/openrockets-hackerman-skull-dark.png', document.currentScript.src).href;
  const DISCORD = '<svg class="or-discord-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><path d="M20.317 4.3698a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.618-1.25.077.077 0 0 0-.078-.037 19.736 19.736 0 0 0-4.885 1.515.07.07 0 0 0-.032.028C.533 9.046-.319 13.58.099 18.058a.082.082 0 0 0 .031.056c2.053 1.508 4.042 2.423 5.993 3.03a.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 12.4 12.4 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.794 8.18 1.794 12.061 0a.074.074 0 0 1 .079.01c.12.099.246.198.373.292a.077.077 0 0 1-.007.128c-.598.343-1.22.644-1.873.891a.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.077.077 0 0 0 .084.029c1.961-.607 3.95-1.522 6.002-3.03a.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.062.062 0 0 0-.031-.029zM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z"/></svg>';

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

  function upgradeChat(link) {
    if (!link) return;
    link.dataset.orDiscordReady = '1';
    link.classList.add('or-community-floating');
    link.setAttribute('aria-label', 'Chat with others on Discord');
    link.querySelectorAll('i.bi-chat-dots-fill,i.bi-chat-fill').forEach(node => node.remove());
    if (!link.querySelector('.or-discord-icon,.bi-discord')) link.insertAdjacentHTML('afterbegin', DISCORD);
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

  function makeChatButton() {
    const link = document.createElement('a');
    link.className = 'or-header-chat-injected or-community-floating';
    link.href = COMMUNITIES;
    link.target = '_top';
    link.setAttribute('aria-label', 'Chat with others on Discord');
    link.innerHTML = DISCORD + '<span>Chat with others</span>';
    link.dataset.orDiscordReady = '1';
    return link;
  }

  function install() {
    const header = document.querySelector('header#main-header,header#site-header,.merch-site-header');
    if (!header || header.querySelector('[data-or-account-shell]')) return;

    const chats = [...header.querySelectorAll('a')].filter(link => /\bChat with others\b/i.test(link.textContent || ''));
    chats.forEach(upgradeChat);
    let chat = chats.at(-1) || null;
    const account = accountControl();

    if (chat) {
      const item = chat.closest('li');
      if (item && item.parentElement) {
        const li = document.createElement('li');
        li.className = 'hds-navigation-menu__item navigation-item or-account-nav-item';
        li.append(account);
        item.insertAdjacentElement('afterend', li);
      } else {
        chat.insertAdjacentElement('afterend', account);
      }
      return;
    }

    const merchActions = header.querySelector('.merch-store-actions') || header.querySelector('#cart-link')?.parentElement;
    if (merchActions) {
      chat = makeChatButton();
      merchActions.append(chat, account);
    }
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