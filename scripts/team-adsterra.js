(() => {
  'use strict';

  const primary = document.getElementById('team-adsterra-primary');
  const bottom = document.getElementById('team-adsterra-bottom-slots');
  if (!primary || !bottom) return;

  const displayUnits = {
    mobile: {
      format: '320x50',
      width: 320,
      height: 50,
      url: 'https://bauval.org/22/024af405dcb2d4af2e5d497869257276',
      config: "atOptions = {\n  'key' : '024af405dcb2d4af2e5d497869257276',\n  'format' : 'iframe',\n  'height' : 50,\n  'width' : 320,\n  'params' : {}\n};"
    },
    desktop: {
      format: '728x90',
      width: 728,
      height: 90,
      url: 'https://bauval.org/22/420feb9701a9922cd8538546b23cea2b',
      config: "atOptions = {\n  'key' : '420feb9701a9922cd8538546b23cea2b',\n  'format' : 'iframe',\n  'height' : 90,\n  'width' : 728,\n  'params' : {}\n};"
    }
  };

  const deferredUnits = [
    {
      format: '468x60',
      width: 468,
      height: 60,
      url: 'https://bauval.org/22/11d1080a110803a90f3c7f0520f35227',
      config: "atOptions = {\n  'key' : '11d1080a110803a90f3c7f0520f35227',\n  'format' : 'iframe',\n  'height' : 60,\n  'width' : 468,\n  'params' : {}\n};"
    },
    {
      format: '300x250',
      width: 300,
      height: 250,
      url: 'https://bauval.org/22/e0b65a290e1cd1a4d1e63e4bf2a99beb',
      config: "atOptions = {\n  'key' : 'e0b65a290e1cd1a4d1e63e4bf2a99beb',\n  'format' : 'iframe',\n  'height' : 250,\n  'width' : 300,\n  'params' : {}\n};"
    },
    {
      format: '160x300',
      width: 160,
      height: 300,
      url: 'https://bauval.org/22/a4324f458f0c5df65b174164c6fb5392',
      config: "atOptions = {\n  'key' : 'a4324f458f0c5df65b174164c6fb5392',\n  'format' : 'iframe',\n  'height' : 300,\n  'width' : 160,\n  'params' : {}\n};"
    },
    {
      format: 'Native Banner',
      width: 700,
      height: 250,
      url: 'https://bauval.org/21/5f2d73b7042d74ec77649b69243878fa',
      nativeId: 'container-5f2d73b7042d74ec77649b69243878fa'
    },
    {
      format: '160x600',
      width: 160,
      height: 600,
      url: 'https://bauval.org/22/e057c0fd1d43114cf2c743c1829c503c',
      config: "atOptions = {\n  'key' : 'e057c0fd1d43114cf2c743c1829c503c',\n  'format' : 'iframe',\n  'height' : 600,\n  'width' : 160,\n  'params' : {}\n};"
    }
  ];

  let started = false;
  let queue = Promise.resolve();

  function targetingAllowed() {
    const consent = window.cookieconsent?.cookieConsentObject?.userConsent;
    return consent?.userAccepted === true && consent.acceptedLevels?.targeting === true;
  }

  function makeSrcdoc(unit, token) {
    const body = unit.nativeId
      ? '<div id="' + unit.nativeId + '"></div>'
      : '<script>' + unit.config + '<\/script>';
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
  const hasCreative = () => Boolean(document.querySelector('iframe, img, a[href]'));
  const observer = new MutationObserver(() => {
    if (hasCreative()) {
      observer.disconnect();
      notify('filled');
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => {
    observer.disconnect();
    notify(hasCreative() ? 'filled' : 'empty');
  }, 8000);
})();
<\/script>`;
    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}body{text-align:center}</style>' +
      '</head><body>' + body +
      '<script data-cfasync="false" src="' + unit.url + '"><\/script>' +
      monitor + '</body></html>';
  }

  function mount(unit, slot) {
    return new Promise((resolve) => {
      const token = Math.random().toString(36).slice(2) + Date.now().toString(36);

      const label = document.createElement('p');
      label.dataset.adsterraLabel = '';
      label.textContent = 'Advertisement';

      const wrap = document.createElement('div');
      wrap.className = 'team-adsterra-frame-wrap';

      const frame = document.createElement('iframe');
      frame.dataset.teamAdsterraFrame = '';
      frame.title = 'Advertisement from Adsterra';
      frame.width = String(unit.width);
      frame.height = String(unit.height);
      frame.loading = slot === primary ? 'eager' : 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
      frame.style.width = Math.min(unit.width, window.innerWidth - 32) + 'px';
      frame.style.height = unit.height + 'px';
      wrap.append(frame);
      slot.replaceChildren(label, wrap);

      let done = false;
      const finish = (filled) => {
        if (done) return;
        done = true;
        clearTimeout(timeout);
        window.removeEventListener('message', onMessage);
        if (filled) {
          slot.dataset.adsterraFilled = '';
        } else {
          slot.removeAttribute('data-adsterra-filled');
          slot.replaceChildren();
          if (slot !== primary) slot.remove();
        }
        resolve();
      };

      const onMessage = (event) => {
        if (event.source !== frame.contentWindow) return;
        const data = event.data;
        if (!data || data.source !== 'openrockets-team-adsterra' || data.token !== token) return;
        finish(data.status === 'filled');
      };

      window.addEventListener('message', onMessage);
      const timeout = setTimeout(() => finish(false), 10000);
      frame.srcdoc = makeSrcdoc(unit, token);
    });
  }

  function start() {
    if (started || !targetingAllowed()) return;
    started = true;

    const primaryUnit = window.matchMedia('(max-width: 747px)').matches
      ? displayUnits.mobile
      : displayUnits.desktop;

    primary.dataset.adsterraPlacement = primaryUnit.format;
    queue = queue.then(() => mount(primaryUnit, primary));

    const bottomObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      bottomObserver.disconnect();

      for (const unit of deferredUnits) {
        const slot = document.createElement('aside');
        slot.dataset.teamAdsterraSlot = '';
        slot.dataset.adsterraPlacement = unit.format;
        slot.className = 'team-adsterra-bottom-slot';
        slot.setAttribute('aria-label', 'Advertisement');
        bottom.append(slot);
        queue = queue.then(() => mount(unit, slot));
      }
    }, { rootMargin: '500px 0px' });

    bottomObserver.observe(bottom);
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
