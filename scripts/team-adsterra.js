(() => {
  'use strict';

  const bottom = document.getElementById('team-adsterra-bottom-slots');
  if (!bottom) return;

  const nativeUnit = {
    format: 'Native Banner',
    width: 1200,
    height: 320,
    url: 'https://bauval.org/21/5f2d73b7042d74ec77649b69243878fa',
    nativeId: 'container-5f2d73b7042d74ec77649b69243878fa'
  };

  let started = false;

  function targetingAllowed() {
    const consent = window.cookieconsent?.cookieConsentObject?.userConsent;
    return consent?.userAccepted === true && consent.acceptedLevels?.targeting === true;
  }

  function makeSrcdoc(token) {
    const monitor = `
<script>
(() => {
  const token = ${JSON.stringify(token)};
  let sent = false;
  const notify = (status) => {
    if (sent) return;
    sent = true;
    parent.postMessage({ source: 'openrockets-team-adsterra', token, status }, '*');
  };
  const hasCreative = () => {
    const links = Array.from(document.querySelectorAll('a[href]')).filter((el) => el.getBoundingClientRect().width > 20 && el.getBoundingClientRect().height > 20);
    const images = Array.from(document.querySelectorAll('img')).filter((el) => el.getBoundingClientRect().width > 20 && el.getBoundingClientRect().height > 20);
    return links.length > 0 || images.length > 0;
  };
  const observer = new MutationObserver(() => {
    if (hasCreative()) {
      observer.disconnect();
      notify('filled');
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
  setTimeout(() => {
    observer.disconnect();
    notify(hasCreative() ? 'filled' : 'empty');
  }, 8000);
})();
<\/script>`;

    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}body{text-align:center}</style>' +
      '</head><body><div id="' + nativeUnit.nativeId + '"></div>' +
      '<script data-cfasync="false" src="' + nativeUnit.url + '"><\/script>' +
      monitor + '</body></html>';
  }

  function mountNative() {
    const slot = document.createElement('aside');
    slot.dataset.teamAdsterraSlot = '';
    slot.dataset.adsterraPlacement = nativeUnit.format;
    slot.className = 'team-adsterra-bottom-slot';
    slot.setAttribute('aria-label', 'Advertisement');

    const label = document.createElement('p');
    label.dataset.adsterraLabel = '';
    label.textContent = 'Advertisement';

    const wrap = document.createElement('div');
    wrap.className = 'team-adsterra-frame-wrap';

    const frame = document.createElement('iframe');
    frame.dataset.teamAdsterraFrame = '';
    frame.title = 'Advertisement from Adsterra';
    frame.width = String(nativeUnit.width);
    frame.height = String(nativeUnit.height);
    frame.loading = 'lazy';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
    frame.style.width = Math.max(0, Math.min(nativeUnit.width, window.innerWidth - 32)) + 'px';
    frame.style.height = nativeUnit.height + 'px';

    wrap.append(frame);
    slot.append(label, wrap);
    bottom.replaceChildren(slot);

    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    let done = false;

    const finish = (filled) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      window.removeEventListener('message', onMessage);

      if (filled) {
        slot.dataset.adsterraFilled = '';
      } else {
        bottom.replaceChildren();
      }
    };

    const onMessage = (event) => {
      if (event.source !== frame.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== 'openrockets-team-adsterra' || data.token !== token) return;
      finish(data.status === 'filled');
    };

    window.addEventListener('message', onMessage);
    const timeout = setTimeout(() => finish(false), 10000);
    frame.srcdoc = makeSrcdoc(token);
  }

  function start() {
    if (started || !targetingAllowed()) return;
    started = true;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      mountNative();
    }, { rootMargin: '500px 0px' });

    observer.observe(bottom);
  }

  function consentChanged() {
    if (targetingAllowed()) {
      start();
      return;
    }
    if (started) location.reload();
  }

  document.addEventListener('cc_userConsentSaved', consentChanged);

  let attempts = 0;
  const timer = setInterval(() => {
    attempts += 1;
    if (targetingAllowed()) {
      clearInterval(timer);
      start();
    } else if (attempts >= 20) {
      clearInterval(timer);
    }
  }, 500);

  start();
})();
