(() => {
  'use strict';

  const SUPABASE_URL = 'https://ahkfuaaryzmcmoarxraq.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_u5nnlGCzUOpDdCtBrbmRtw_doE4Osgl';
  const OPENROCKETS_ADS_LOGO = 'https://openrockets.com/v/89769876987987.png';
  const SCIENTIFIC_TEENAGER_LOGO = new URL('../assets/brand/scientific-teenager-wordmark-transparent.png', document.currentScript.src).href;
  const WHY_LINK = 'https://zeroprofit.org/ads';
  const slots = Array.from(document.querySelectorAll('[data-openrockets-ad]'));
  if (!slots.length) return;

  let dropdownSequence = 0;

  function safeWebUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }

  function normalizeAd(row) {
    const imageUrl = safeWebUrl(row.image_url);
    const linkUrl = safeWebUrl(row.link_url);
    if (!imageUrl || !linkUrl) return null;

    return {
      imageUrl,
      linkUrl,
      altText: String(row.alt_text || row.nonprofit_name || 'Nonprofit advertisement'),
    };
  }

  function createAdContents(currentAd) {
    const container = document.createElement('div');
    container.className = 'or-ad-container';

    const link = document.createElement('a');
    link.href = currentAd.linkUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'or-ad-link';

    const image = document.createElement('img');
    image.src = currentAd.imageUrl;
    image.alt = currentAd.altText;
    image.className = 'or-ad-image';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    link.append(image);

    container.append(link, createAdBadge(false, currentAd.type === 'sponsor'));
    return container;
  }

  function createAdBadge(isEditorial = false, isSponsor = false) {
    const badge = document.createElement('div');
    badge.className = 'or-ad-badge-container';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'or-ad-badge-toggle';
    toggle.setAttribute('aria-label', 'About OpenRockets Ads');
    toggle.setAttribute('aria-expanded', 'false');
    const descriptionId = 'or-ad-why-' + (++dropdownSequence);
    toggle.setAttribute('aria-controls', descriptionId);

    const logo = document.createElement('img');
    logo.src = OPENROCKETS_ADS_LOGO;
    logo.alt = 'OpenRockets Ads';
    logo.className = 'or-ad-badge-logo';
    toggle.append(logo);

    const separator = document.createElement('span');
    separator.className = 'or-ad-badge-separator';
    separator.textContent = '•';
    toggle.append(separator);

    const why = document.createElement('span');
    why.className = 'or-ad-badge-text-why';
    why.textContent = 'Why?';
    toggle.append(why);

    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('viewBox', '0 0 20 20');
    chevron.setAttribute('fill', 'currentColor');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.classList.add('or-ad-badge-chevron');
    const chevronPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    chevronPath.setAttribute('fill-rule', 'evenodd');
    chevronPath.setAttribute('clip-rule', 'evenodd');
    chevronPath.setAttribute('d', 'M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z');
    chevron.append(chevronPath);
    toggle.append(chevron);

    const dropdown = document.createElement('div');
    dropdown.className = 'or-ad-dropdown';
    dropdown.id = descriptionId;
    dropdown.hidden = true;

    const explanation = document.createElement('p');
    explanation.append(document.createTextNode(
      isSponsor
        ? 'This advertisement features an OpenRockets sponsor.'
        : isEditorial
        ? 'This placement features an article from The Scientific Teenager, a publication by OpenRockets.'
        : 'OpenRockets ads is an advertisement network for nonprofits and communities started by people under the age of 20. We provide them the ability to post ads for 100% free with a rigorous moderation process, abuse protection, and analytics for the best visibility.'
    ));
    explanation.append(document.createElement('br'), document.createElement('br'));
    explanation.append(document.createTextNode(
      'You are seeing this ad because you are using a product or service developed by OpenRockets Inc.'
    ));
    explanation.append(document.createElement('br'), document.createElement('br'));

    const learnMore = document.createElement('a');
    learnMore.href = WHY_LINK;
    learnMore.target = '_blank';
    learnMore.rel = 'noopener noreferrer';
    learnMore.textContent = 'Learn more at zeroprofit.org/ads';
    explanation.append(learnMore);
    dropdown.append(explanation);

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(expanded));
      dropdown.hidden = !expanded;
      chevron.classList.toggle('expanded', expanded);
    });

    badge.append(toggle, dropdown);
    return badge;
  }

  async function loadSponsorAds() {
    const endpoint = new URL('/rest/v1/openrockets_sponsor_creatives', SUPABASE_URL);
    endpoint.search = new URLSearchParams({select:'id,sponsor,destination_url,alt_text',enabled:'eq.true',limit:'100'}).toString();
    const response = await fetch(endpoint, {headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Accept:'application/json'},credentials:'omit',signal:AbortSignal.timeout(6500),referrerPolicy:'no-referrer'});
    if (!response.ok) throw new Error('Sponsor feed request failed: '+response.status);
    const rows = await response.json();
    if (!Array.isArray(rows)) return [];
    const ads=rows.flatMap(row => {
      if (!/^\d{6}$/.test(String(row.id))) return [];
      const linkUrl=safeWebUrl(row.destination_url);
      if (!linkUrl) return [];
      const imageUrl=new URL('/functions/v1/sponsor-creative-image?id='+encodeURIComponent(row.id), SUPABASE_URL).href;
      return [{type:'sponsor',imageUrl,linkUrl,altText:String(row.alt_text||'Sponsor advertisement')}];
    });
    for(let i=ads.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ads[i],ads[j]]=[ads[j],ads[i]];}
    return ads;
  }

  async function loadAcceptedAds() {
    const endpoint = new URL('/rest/v1/free_ads', SUPABASE_URL);
    endpoint.search = new URLSearchParams({
      select: 'nonprofit_name,image_url,link_url,alt_text',
      status: 'eq.accepted',
      order: 'created_at.desc',
      limit: '100',
    }).toString();

    const response = await fetch(endpoint, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Accept: 'application/json',
      },
      credentials: 'omit',
      signal: AbortSignal.timeout(6500),
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error('Ad feed request failed: ' + response.status);

    const rows = await response.json();
    if (!Array.isArray(rows)) return [];
    const ads = rows.map(normalizeAd).filter(Boolean);
    for (let index = ads.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [ads[index], ads[other]] = [ads[other], ads[index]];
    }
    return ads;
  }

  async function loadArticlePromos() {
    const endpoint = new URL('/rest/v1/articles', SUPABASE_URL);
    endpoint.search = new URLSearchParams({
      select: 'id,slug,title,image_url,views,authors(name)',
      published: 'eq.true',
      views: 'gt.0',
      order: 'views.desc,id.asc',
      limit: '250',
    }).toString();

    const response = await fetch(endpoint, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Accept: 'application/json' },
      credentials: 'omit',
      signal: AbortSignal.timeout(6500),
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error('Article feed request failed: ' + response.status);

    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.length) return [];

    // Keep articles in the upper half by views, including ties at the cutoff.
    const cutoff = Number(rows[Math.ceil(rows.length / 2) - 1].views);
    const maxViews = Number(rows[0].views);
    const candidates = rows.filter(row => Number(row.views) >= cutoff).flatMap(row => {
      const thumbnail = safeWebUrl(row.image_url);
      const author = (Array.isArray(row.authors) ? row.authors[0]?.name : row.authors?.name)?.trim();
      const title = typeof row.title === 'string' ? row.title.trim() : '';
      const slug = typeof row.slug === 'string' ? row.slug.trim() : '';
      if (!thumbnail || !author || !title || !slug || slug === '.' || slug === '..') return [];
      return [{
        type: 'article',
        title,
        author,
        thumbnail,
        views: Number(row.views),
        linkUrl: new URL('/p/' + encodeURIComponent(slug), 'https://mag.openrockets.com').href,
      }];
    });

    // Weighted sampling without replacement. The square-root rank curve and
    // log view score favor popular pieces while still giving every candidate a chance.
    return candidates.map((article, index) => {
      const rank = 1 - index / Math.max(1, candidates.length - 1);
      const popularity = Math.log1p(article.views) / Math.log1p(maxViews);
      const weight = 0.5 + 2 * Math.sqrt(rank) + 2 * popularity;
      const randomPriority = -Math.log(1 - Math.random()) / weight;
      return { article, randomPriority };
    }).sort((a, b) => a.randomPriority - b.randomPriority).map(({ article }) => article);
  }

  function mixPromos(ads, articles) {
    const promos = [];
    let adIndex = 0;
    let articleIndex = 0;
    let openSlots = Math.min(slots.length, ads.length + articles.length);
    let articleSlots = Math.max(0, openSlots - ads.length);

    if (ads.length && articles.length && openSlots > 1) {
      articleSlots = Math.min(articles.length, openSlots - 1,
        Math.max(articleSlots, 1, Math.round(openSlots * 0.35)));
    } else if (ads.length && articles.length && openSlots === 1 && Math.random() < 0.35) {
      articleSlots = 1;
    }

    while (adIndex < ads.length || articleIndex < articles.length) {
      const articleChance = openSlots > 0 ? articleSlots / openSlots : 0.35;
      const useArticle = articleIndex < articles.length &&
        (adIndex >= ads.length || Math.random() < articleChance);
      promos.push(useArticle ? articles[articleIndex++] : ads[adIndex++]);
      if (openSlots > 0) {
        openSlots -= 1;
        if (useArticle) articleSlots -= 1;
      }
    }
    return promos;
  }

  function createArticlePromo(article) {
    const card = document.createElement('a');
    card.className = 'or-promo';
    card.href = article.linkUrl;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const thumbnail = document.createElement('img');
    thumbnail.className = 'or-promo-thumbnail';
    thumbnail.src = article.thumbnail;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    thumbnail.decoding = 'async';
    thumbnail.referrerPolicy = 'no-referrer';

    const copy = document.createElement('div');
    copy.className = 'or-promo-copy';

    const brand = document.createElement('div');
    brand.className = 'or-promo-brand';

    const logo = document.createElement('img');
    logo.className = 'or-promo-logo';
    logo.src = SCIENTIFIC_TEENAGER_LOGO;
    logo.alt = '';
    logo.width = 760;
    logo.height = 202;

    const label = document.createElement('span');
    label.className = 'or-promo-label';
    label.textContent = 'The Scientific Teenager';
    brand.append(logo, label);

    const articleCopy = document.createElement('div');
    articleCopy.className = 'or-promo-article';

    const title = document.createElement('strong');
    title.className = 'or-promo-title';
    title.textContent = article.title;

    const byline = document.createElement('span');
    byline.className = 'or-promo-byline';
    byline.textContent = 'By ' + article.author;
    articleCopy.append(title, byline);

    const more = document.createElement('span');
    more.className = 'or-promo-more';
    more.textContent = 'Read more';

    copy.append(brand, articleCopy, more);
    card.append(thumbnail, copy);

    const frame = document.createElement('div');
    frame.className = 'or-promo-frame';
    frame.append(card, createAdBadge(true));
    return frame;
  }

  // Homepage advertisements occupy measured free space only. Main content stays
  // in normal flow; the ad layer neither changes the section grid nor adds height.
  const homeMain = document.querySelector('body:has(#maple-live-section) #main-content');
  const adaptiveSlots = homeMain ? slots.filter(slot => homeMain.contains(slot) && !slot.hasAttribute('data-or-fixed-ad')) : [];
  const adaptiveSet = new Set(adaptiveSlots);
  let adaptiveLayer = null, layoutTimer = 0;
  const observed = new Set();
  const sideSections = '.or-native-x-placement,#maple-live-section,#network-security-section,#openrockets-opensource-feature,#free-infrastructure-section,#impact-missions-section,#teen-nonprofit-forum,#openrockets-donates,#license-family-section,#licenseu18-petition,.partners-section,.or-section,.zp-section';
  const centerSelector = ':scope > .section-container,:scope > .maple-live-shell,:scope > .community-forum-wrap,:scope > .partners-wrap,:scope > .or-container,:scope > .zp-container,:scope > .or-native-x-grid,:scope > .licenseu18-wrap';
  const pressure = 6;

  function scheduleAdaptive() {
    if (!homeMain || !adaptiveLayer || layoutTimer) return;
    layoutTimer = setTimeout(() => { layoutTimer=0; requestAnimationFrame(placeAdaptive); }, 100);
  }
  const layoutObserver = homeMain ? new ResizeObserver(scheduleAdaptive) : null;
  function observe(el) {
    if (layoutObserver && !observed.has(el)) { observed.add(el); layoutObserver.observe(el); }
  }

  function ensureAdaptiveLayer() {
    if (adaptiveLayer) return adaptiveLayer;
    adaptiveLayer=document.createElement('div');
    adaptiveLayer.id='or-home-ad-placement-layer';
    homeMain.append(adaptiveLayer);
    observe(homeMain);
    for (const el of homeMain.querySelectorAll(sideSections)) observe(el);
    const changes=new MutationObserver(records => {
      if (records.some(r => !adaptiveLayer.contains(r.target))) scheduleAdaptive();
    });
    changes.observe(homeMain,{childList:true,subtree:true});
    addEventListener('resize',scheduleAdaptive,{passive:true});
    addEventListener('load',scheduleAdaptive,{once:true});
    if(document.fonts?.ready)document.fonts.ready.then(scheduleAdaptive);
    return adaptiveLayer;
  }

  function updateHomeRail(slot) {
    if (!adaptiveSet.has(slot)) return;
    if (slot.hidden) { slot.dataset.orAdaptivePlaced='false'; scheduleAdaptive(); return; }
    const layer=ensureAdaptiveLayer();
    if (slot.parentElement!==layer) {
      slot.classList.add('or-ad-adaptive');
      slot.dataset.orAdaptivePlaced='false';
      layer.append(slot);
    }
    const image=slot.querySelector('.or-ad-image, .or-promo-thumbnail');
    if(image){image.loading='eager';image.addEventListener('load',scheduleAdaptive,{once:true});}
    scheduleAdaptive();
  }

  function placeAdaptive() {
    if (!adaptiveLayer?.isConnected) return;
    const active=adaptiveSlots.filter(slot=>slot.parentElement===adaptiveLayer&&!slot.hidden);
    if (!active.length) return;
    const root=homeMain.getBoundingClientRect();
    const layer=adaptiveLayer.getBoundingClientRect();
    const viewportWidth=document.documentElement.clientWidth;
    const mobile=viewportWidth<=760;
    const minWidth=mobile?112:145;
    const minHeight=100;
    const candidates=[], blockers=[], used=[];
    const visible=el=>{
      const r=el.getBoundingClientRect();
      return r.width>0&&r.height>0&&!el.hidden&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none';
    };
    const rect=(left,top,right,bottom)=>({left,top,right,bottom,width:right-left,height:bottom-top});
    const intersects=(a,b,pad=0)=>a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;
    const add=(left,top,right,bottom,kind,priority)=>{
      const r=rect(Math.max(4,root.left+4,left),Math.max(root.top+2,top),Math.min(viewportWidth-4,root.right-4,right),Math.min(root.bottom-2,bottom));
      if(r.width>=minWidth&&r.height>=minHeight)candidates.push({...r,kind,priority});
    };

    // Find unused intervals between and below the measured, independently
    // packed tweet cards. An empty column is a candidate too.
    for(const grid of homeMain.querySelectorAll('.or-native-x-grid')) {
      observe(grid);
      const g=grid.getBoundingClientRect();
      if(g.height<minHeight||g.width<minWidth)continue;
      const cards=Array.from(grid.querySelectorAll(':scope > .or-native-x-slot')).filter(visible).map(el=>el.getBoundingClientRect());
      if(!cards.length)continue;
      const sample=cards[0],columns=mobile?2:3,gap=mobile?10:22;
      const colWidth=sample.width>0?sample.width:(g.width-gap*(columns-1))/columns;
      for(let col=0;col<columns;col++){
        const left=g.left+col*(colWidth+gap),right=Math.min(g.right,left+colWidth);
        if(right-left<minWidth)continue;
        const hits=cards.filter(r=>r.left<right-2&&r.right>left+2).sort((a,b)=>a.top-b.top);
        let cursor=g.top;
        for(const hit of hits){
          add(left+3,cursor+pressure,right-3,hit.top-pressure,'tweet-gap',3);
          cursor=Math.max(cursor,hit.bottom);
        }
        add(left+3,cursor+pressure,right-3,g.bottom-3,'tweet-gap',3);
      }
    }

    // Probe the free space outside the central content bounds, not fixed
    // breakpoints. Split tall rails into several valid alternatives.
    for(const section of homeMain.querySelectorAll(sideSections)) {
      observe(section);
      if(!visible(section))continue;
      const b=section.getBoundingClientRect();
      const inner=Array.from(section.querySelectorAll(centerSelector)).filter(visible);
      if(!inner.length)continue;
      const boxes=inner.map(el=>el.getBoundingClientRect());
      const left=Math.min(...boxes.map(r=>r.left)),right=Math.max(...boxes.map(r=>r.right));
      for(let y=b.top+12;y+minHeight<=b.bottom-12;y+=210){
        const bottom=Math.min(b.bottom-12,y+340);
        add(b.left+8,y,left-12,bottom,'left-rail',2);
        add(right+12,y,b.right-8,bottom,'right-rail',2);
      }
    }

    // Conservative occupied rectangles: no ad may cover readable text,
    // controls, images, a tweet card, media, an existing advertisement, etc.
    const blockedSelector='a,button,input,textarea,select,iframe,video,canvas,img,h1,h2,h3,h4,p,li,summary,.or-native-x-slot,.homepage-group-card,.partner-box,.commercial-ad,[data-openrockets-ad]';
    for(const el of homeMain.querySelectorAll(blockedSelector)){
      if(adaptiveLayer.contains(el)||!visible(el))continue;
      const r=el.getBoundingClientRect();
      if(r.width>1&&r.height>1)blockers.push(r);
    }

    const fits=(r)=>!blockers.some(b=>intersects(r,b,2))&&!used.some(b=>intersects(r,b,8));
    active.forEach((slot,index)=>{
      slot.dataset.orAdaptivePlaced='false';
      const photo=slot.querySelector('.or-ad-image');
      const editorial=slot.querySelector('.or-promo-frame');
      const options=[];
      const heightCache=new Map();
      for(const c of candidates){
        let width,height,imageHeight=0;
        if(photo){
          const ratio=photo.naturalWidth>0&&photo.naturalHeight>0?photo.naturalWidth/photo.naturalHeight:1.2;
          const badge=30;
          const maxImage=Math.min(260,c.height-badge);
          width=Math.min(c.width,mobile?190:245,maxImage*ratio);
          imageHeight=width/ratio;
          if(width<minWidth||imageHeight<65)continue;
          height=imageHeight+badge;
        }else if(editorial){
          width=Math.min(c.width,mobile?190:245);
          if(width<150||c.height<140)continue;
          const rounded=Math.floor(width);
          if(!heightCache.has(rounded)){
            slot.style.setProperty('--or-adaptive-width',rounded+'px');
            slot.style.setProperty('--or-adaptive-height','auto');
            heightCache.set(rounded,Math.ceil(editorial.getBoundingClientRect().height));
          }
          height=heightCache.get(rounded)+2;
          if(height>c.height||height<100)continue;
        }else continue;
        const left=c.left+(c.width-width)/2,top=c.top;
        const box=rect(left,top,left+width,top+height);
        if(!fits(box))continue;
        const score=(width*height)/1000+c.priority*4-(top-root.top)/1800;
        options.push({box,imageHeight,score,kind:c.kind});
      }
      options.sort((a,b)=>b.score-a.score);
      const best=options[0];
      if(!best){
        slot.dataset.orAdaptivePlaced='false';
        slot.style.removeProperty('--or-adaptive-width');
        slot.style.removeProperty('--or-adaptive-height');
        return;
      }
      used.push(best.box);
      slot.style.setProperty('--or-adaptive-width',Math.floor(best.box.width)+'px');
      slot.style.setProperty('--or-adaptive-height',Math.floor(best.box.height)+'px');
      if(photo)slot.style.setProperty('--or-adaptive-image-height',Math.floor(best.imageHeight)+'px');
      slot.style.left=Math.round(best.box.left-layer.left)+'px';
      slot.style.top=Math.round(best.box.top-layer.top)+'px';
      slot.dataset.orAdaptiveKind=best.kind;
      slot.dataset.orAdaptivePlaced='true';
    });
    adaptiveLayer.dataset.candidateCount=String(candidates.length);
    adaptiveLayer.dataset.placedCount=String(used.length);
  }

  function fillSlot(slot, ads, startIndex, loading = 'lazy') {
    let attempts = 0;
    function renderNext() {
      if (attempts >= ads.length) {
        slot.hidden = true;
        slot.replaceChildren();
        updateHomeRail(slot);
        return;
      }
      const ad = ads[(startIndex + attempts) % ads.length];
      attempts += 1;
      const card = ad.type === 'article' ? createArticlePromo(ad) : createAdContents(ad);
      const image = card.querySelector('.or-ad-image, .or-promo-thumbnail');
      image.loading = loading;
      image.addEventListener('error', renderNext, { once: true });
      slot.replaceChildren(card);
      slot.hidden = false;
      updateHomeRail(slot);
    }
    renderNext();
  }

  function setupVignette(ads) {
    const dialog = document.createElement('dialog');
    dialog.className = 'or-vignette-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-label', 'Advertisement');

    const closeRow = document.createElement('div');
    closeRow.className = 'or-vignette-close-row';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'or-vignette-close';
    closeButton.setAttribute('aria-label', 'Close advertisement');

    const closeText = document.createElement('span');
    closeText.textContent = 'Close';
    closeButton.append(closeText);

    const closeIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    closeIcon.setAttribute('viewBox', '0 0 24 24');
    closeIcon.setAttribute('fill', 'none');
    closeIcon.setAttribute('stroke', 'currentColor');
    closeIcon.setAttribute('stroke-width', '2');
    closeIcon.setAttribute('aria-hidden', 'true');
    const closePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    closePath.setAttribute('stroke-linecap', 'round');
    closePath.setAttribute('stroke-linejoin', 'round');
    closePath.setAttribute('d', 'M6 6l12 12M18 6 6 18');
    closeIcon.append(closePath);
    closeButton.append(closeIcon);
    closeRow.append(closeButton);

    const scroll = document.createElement('div');
    scroll.className = 'or-vignette-scroll';

    const adPanel = document.createElement('section');
    adPanel.className = 'or-ad-wrapper';
    adPanel.setAttribute('aria-label', 'Advertisement');
    adPanel.hidden = true;
    fillSlot(adPanel, ads, slots.length, 'eager');
    scroll.append(adPanel);

    dialog.append(closeRow, scroll);
    document.body.append(dialog);

    let pendingTarget = null;
    let clickCount = 0;
    try {
      clickCount = Number.parseInt(sessionStorage.getItem('vignette_click_count') || '0', 10) || 0;
    } catch {
      // Keep the count in memory if session storage is unavailable.
    }

    function continueToLink() {
      const target = pendingTarget;
      pendingTarget = null;
      dialog.close();
      if (!target) return;
      if (target.newTab) {
        window.open(target.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.assign(target.href);
      }
    }

    closeButton.addEventListener('click', continueToLink);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      continueToLink();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) continueToLink();
    });

    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || dialog.open) return;
      const clicked = event.target instanceof Element ? event.target : null;
      const link = clicked?.closest('a[href]');
      if (!link || link.closest('[role="dialog"], header, nav, [data-openrockets-ad], #main-content > .hero-section-container:first-child') ||
          link.hasAttribute('download') || link.getAttribute('href').startsWith('#')) return;

      const url = new URL(link.href, location.href);
      if (!['http:', 'https:'].includes(url.protocol)) return;
      if (url.origin === location.origin && url.pathname === location.pathname &&
          url.search === location.search) return;
      const target = (link.getAttribute('target') || '_self').toLowerCase();
      if (target !== '_blank' && target !== '_self') return;

      clickCount += 1;
      try {
        sessionStorage.setItem('vignette_click_count', String(clickCount));
      } catch {
        // The in-memory counter already includes this click.
      }
      const image = adPanel.querySelector('.or-ad-image');
      if (clickCount % 2 === 0 || !image?.complete || !image.naturalWidth) return;

      try {
        dialog.showModal();
      } catch {
        return;
      }
      pendingTarget = { href: url.href, newTab: target === '_blank' };
      event.preventDefault();
      event.stopPropagation();
    }, { capture: true });
  }

  Promise.allSettled([loadAcceptedAds(), loadArticlePromos(), loadSponsorAds()]).then(([adResult, articleResult, sponsorResult]) => {
    const ads = [...(sponsorResult.status === 'fulfilled' ? sponsorResult.value : []), ...(adResult.status === 'fulfilled' ? adResult.value : [])];
    const articles = articleResult.status === 'fulfilled' ? articleResult.value : [];
    for (const result of [adResult, articleResult, sponsorResult]) {
      if (result.status === 'rejected') console.warn('[OpenRockets Ads]', result.reason);
    }
    const promos = mixPromos(ads, articles);
    if (promos.length) slots.forEach((slot, index) => fillSlot(slot, promos, index));
    if (ads.length && document.getElementById('homepage-advertisement')) setupVignette(ads);
  });
})();
