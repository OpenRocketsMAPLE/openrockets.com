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
      url: 'https://bauval.org/21/5f2d73b7042d74ec77649b69243878fa',
      nativeId: 'team-container-5f2d73b7042d74ec77649b69243878fa'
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

  function createSlot(unit, extraClass = '') {
    const slot = document.createElement('aside');
    slot.dataset.teamAdsterraSlot = '';
    slot.dataset.adsterraPlacement = unit.format;
    slot.className = extraClass;
    slot.setAttribute('aria-label', 'Advertisement');

    const label = document.createElement('p');
    label.dataset.adsterraLabel = '';
    label.textContent = 'Advertisement';

    const content = document.createElement('div');
    content.style.cssText = 'margin:auto;max-width:100%;';
    if (unit.width) content.style.width = unit.width + 'px';

    slot.append(label, content);
    return { slot, label, content };
  }

  function hasCreative(content) {
    return Boolean(content.querySelector('iframe, img, a[href]'));
  }

  function mount(unit, holder) {
    const { slot, content } = holder;

    return new Promise((resolve) => {
      let settled = false;
      const finish = (filled) => {
        if (settled) return;
        settled = true;
        observer.disconnect();
        clearTimeout(timeout);
        if (filled) {
          slot.dataset.adsterraFilled = '';
        } else {
          slot.replaceChildren();
        }
        resolve();
      };

      const observer = new MutationObserver(() => {
        if (hasCreative(content)) finish(true);
      });
      observer.observe(content, { childList: true, subtree: true });

      if (unit.nativeId) {
        const target = document.createElement('div');
        target.id = unit.nativeId;
        content.append(target);
      } else {
        const config = document.createElement('script');
        config.textContent = unit.config;
        content.append(config);
      }

      const loader = document.createElement('script');
      loader.setAttribute('data-cfasync', 'false');
      loader.async = Boolean(unit.nativeId);
      loader.src = unit.url;
      loader.addEventListener('error', () => finish(false), { once: true });
      loader.addEventListener('load', () => {
        setTimeout(() => {
          if (hasCreative(content)) finish(true);
        }, 300);
      }, { once: true });
      content.append(loader);

      const timeout = setTimeout(() => finish(hasCreative(content)), 8000);
    });
  }

  function start() {
    if (started || !targetingAllowed()) return;
    started = true;

    const primaryUnit = window.matchMedia('(max-width: 747px)').matches
      ? displayUnits.mobile
      : displayUnits.desktop;

    const primaryHolder = createSlot(primaryUnit);
    primary.replaceChildren(...primaryHolder.slot.childNodes);
    primary.dataset.adsterraPlacement = primaryUnit.format;
    queue = queue.then(() => mount(primaryUnit, {
      slot: primary,
      label: primary.querySelector('[data-adsterra-label]'),
      content: primary.lastElementChild
    }));

    const bottomObserver = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      bottomObserver.disconnect();

      for (const unit of deferredUnits) {
        const holder = createSlot(unit, 'team-adsterra-bottom-slot');
        bottom.append(holder.slot);
        queue = queue.then(() => mount(unit, holder));
      }
    }, { rootMargin: '500px 0px' });

    bottomObserver.observe(bottom);
  }

  function clearIfConsentRemoved() {
    if (targetingAllowed()) {
      start();
      return;
    }
    if (!started) return;
    location.reload();
  }

  document.addEventListener('cc_userConsentSaved', clearIfConsentRemoved);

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
