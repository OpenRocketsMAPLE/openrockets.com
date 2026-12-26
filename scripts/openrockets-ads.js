(() => {
  'use strict';

  const SUPABASE_URL = 'https://ahkfuaaryzmcmoarxraq.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_u5nnlGCzUOpDdCtBrbmRtw_doE4Osgl';
  const OPENROCKETS_ADS_LOGO = 'https://openrockets.com/v/89769876987987.png';
  const SCIENTIFIC_TEENAGER_LOGO = new URL('../assets/brand/scientific-teenager-wordmark-transparent.png', document.currentScript.src).href;
  const WHY_LINK = 'https://zeroprofit.org/ads';
  let slots = Array.from(document.querySelectorAll('[data-openrockets-ad]'));
  const homeMain = /^\/(?:index\.html)?$/.test(location.pathname) && document.querySelector('#main-content:has(#maple-live-section)');
  const alignedRoute = document.body.dataset.orAlignedAds === 'true' && !!document.querySelector('.or-aligned-ad-row');
  if (!slots.length && !homeMain) return;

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

  // Route only homepage advertising links through our static checked exit page.
  function adLink(destination) {
    if (!homeMain && !alignedRoute) return destination;
    const url = new URL('/link/', 'https://openrockets.com');
    url.searchParams.set('url', destination);
    return url.href;
  }

  function adLabel(badge) {
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'or-home-ad-label';
    label.textContent = 'Advertisement';
    label.setAttribute('aria-label', 'Advertisement: why am I seeing this?');
    const toggle = badge.querySelector('.or-ad-badge-toggle');
    label.addEventListener('click', () => toggle?.click());
    return label;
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

  function fallbackSponsors(){
    // Existing, approved sponsor branding from the same OpenRockets site.
    // Only used if remote inventory is unavailable; these are not simulated
    // sponsor campaigns and do not depend on the database or an external image host.
    return [
      {type:'sponsor',imageUrl:new URL('/assets/home/fastmail-logo.png',location.origin).href,linkUrl:'https://www.fastmail.com/',altText:'Fastmail',fallback:true},
      {type:'sponsor',imageUrl:new URL('/assets/home/leafcloud-logo.svg',location.origin).href,linkUrl:'https://leaf.cloud/',altText:'Leafcloud',fallback:true}
    ];
  }

  function createAdContents(currentAd) {
    const container = document.createElement('div');
    container.className = 'or-ad-container';

    const link = document.createElement('a');
    link.href = adLink(currentAd.linkUrl);
    link.target = '_blank';
    link.rel = 'sponsored noopener noreferrer';
    link.className = 'or-ad-link';

    const image = document.createElement('img');
    image.src = currentAd.imageUrl;
    image.alt = currentAd.altText;
    image.className = 'or-ad-image';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    link.append(image);
    if(currentAd.fallback){
      container.classList.add('or-ad-fallback');
      const copy=document.createElement('span');
      copy.className='or-ad-fallback-copy';
      copy.textContent=currentAd.altText+' — OpenRockets sponsor';
      link.append(copy);
      // A plain labelled link remains useful if the existing logo fails.
      image.addEventListener('error',()=>image.hidden=true,{once:true});
    }

    const badge = createAdBadge(false, currentAd.type === 'sponsor');
    if (homeMain || alignedRoute) container.append(adLabel(badge));
    container.append(link, badge);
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
    learnMore.href = adLink(WHY_LINK);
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
    card.href = adLink(article.linkUrl);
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
    const badge = createAdBadge(true);
    if (homeMain || alignedRoute) frame.append(adLabel(badge));
    frame.append(card, badge);
    return frame;
  }

  // The homepage owns precisely one in-flow footer ad. Everything else is
  // measured against the rendered page and positioned in an isolated layer.
  // No content grid, section, tweet, or wave is moved or resized by an ad.
  let adaptiveLayer = null, adaptiveSlots = [], editorialSlots = [], layoutTimer = 0, layoutObserver, viewportTimer = 0;
  let lastViewport = '';
  const observed = new Set();
  const sideSections = '.or-native-x-placement,.hero-section-container,.anthropic-section,.section,#or-homepage-groups-intro,.blog-slider,#maple-live-section,#network-security-section,#openrockets-opensource-feature,#free-infrastructure-section,#impact-missions-section,#teen-nonprofit-forum,#openrockets-donates,#license-family-section,#licenseu18-petition,.partners-section,.or-section,.zp-section';
  const controlSelector = 'a,button,input,textarea,select,iframe,video,canvas,img,picture,svg,h1,h2,h3,h4,h5,h6,p,li,summary,pre,table,details,[role=button],[role=dialog],.or-native-x-slot,.or-native-x-more-shell,.homepage-group-card,.partner-box,.commercial-ad,.or-section-wave,#homepage-nyt-ad,[data-or-home-bottom]';
  const minClearance = 8;

  function scheduleAdaptive() {
    if (!adaptiveLayer || layoutTimer || viewportTimer) return;
    // Do not hide all existing ads during every carousel/text/resize event.
    // The original blanket hide caused repeated invisible intervals on the
    // animated homepage. Recompute atomically before the next paint.
    layoutTimer = setTimeout(() => {
      requestAnimationFrame(() => {
        layoutTimer=0;
        placeAdaptive();
      });
    }, 160);
  }
  // Viewport resize is not a scroll. Remove stale absolute placements at once
  // and calculate a new set after the new responsive layout has settled.
  function viewportChanged() {
    if(!adaptiveLayer)return;
    const dimensions = document.documentElement.clientWidth + ':' + document.documentElement.clientHeight;
    if(dimensions===lastViewport)return;
    lastViewport=dimensions;
    for(const slot of adaptiveSlots)slot.dataset.orAdaptivePlaced='false';
    clearTimeout(layoutTimer); layoutTimer=0;
    clearTimeout(viewportTimer);
    viewportTimer=setTimeout(()=>{
      viewportTimer=0;
      requestAnimationFrame(placeAdaptive);
    },80);
  }
  function observe(el) {
    if (layoutObserver && !observed.has(el)) {
      observed.add(el);
      layoutObserver.observe(el);
    }
  }
  function rect(left,top,right,bottom){
    return {left,top,right,bottom,width:right-left,height:bottom-top};
  }
  function visible(el) {
    if (!el?.isConnected || el.hidden || !el.getClientRects().length) return false;
    const r=el.getBoundingClientRect(), style=getComputedStyle(el);
    return r.width>0 && r.height>0 && style.visibility!=='hidden' && style.display!=='none' && style.opacity!=='0';
  }
  const intersects=(a,b,pad=0)=>a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;

  function prepareHomepageSlots() {
    if (!homeMain) return;
    homeMain.dataset.orHomeAdMode='adaptive';
    // The Worker may have added fixed placeholders; retain only its actual
    // footer placement, otherwise move the existing bottom ad beyond main.
    let bottom=document.querySelector('.or-ad-mount[data-ad-mount="footer-native"] [data-openrockets-ad]') ||
      document.getElementById('homepage-advertisement');
    if (!bottom) {
      bottom=document.createElement('aside');
      bottom.className='or-ad-wrapper';
      bottom.setAttribute('data-openrockets-ad','');
      bottom.setAttribute('aria-label','Advertisement');
      bottom.hidden=true;
    }
    for (const slot of slots) {
      if (slot===bottom) continue;
      const wrapper=slot.parentElement;
      if (wrapper?.matches('.or-ad-mount') && wrapper.childElementCount===1) wrapper.remove();
      else slot.remove();
    }
    bottom.dataset.orHomeBottom='true';
    bottom.id='homepage-advertisement';
    bottom.removeAttribute('data-or-fixed-ad');
    if (!bottom.isConnected || homeMain.contains(bottom)) homeMain.after(bottom);
    // No empty in-flow wrappers may manufacture blank space.
    for (const wrapper of document.querySelectorAll('.or-ad-mount')) {
      if (!wrapper.querySelector('[data-openrockets-ad]')) wrapper.remove();
    }
    adaptiveLayer=document.createElement('div');
    adaptiveLayer.id='or-home-ad-layout-v3';
    // The application shell is an isolated stacking context. Mount inside it
    // so its sticky/fixed header and all higher layers stay ABOVE every ad.
    // A body-level overlay could cover that header despite its own high z-index.
    const appShell=homeMain.closest('#__next') || homeMain.parentElement || document.body;
    appShell.append(adaptiveLayer);
    // Fourteen normal slots plus at most two additional editorial placements.
    // These are geometry-checked overlays only; they never reserve page space.
    adaptiveSlots=Array.from({length:16},(_,i)=>{
      const slot=document.createElement('aside');
      slot.className='or-ad-wrapper or-ad-adaptive';
      slot.setAttribute('data-openrockets-ad','');
      slot.setAttribute('aria-label','Advertisement');
      slot.dataset.orAdaptivePlaced='false';
      slot.dataset.orAdIndex=String(i);
      if(i>=14)slot.dataset.orEditorialExtra='true';
      slot.hidden=true;
      adaptiveLayer.append(slot);
      return slot;
    });
    editorialSlots=adaptiveSlots.filter(slot=>slot.dataset.orEditorialExtra==='true');
    slots=[...adaptiveSlots.filter(slot=>!editorialSlots.includes(slot)),bottom];
    if (typeof ResizeObserver==='function') {
      layoutObserver=new ResizeObserver(scheduleAdaptive);
      observe(homeMain);
      for(const el of homeMain.querySelectorAll(sideSections+',.or-native-x-grid,.or-native-x-slot'))observe(el);
    }
    new MutationObserver(records=>{
      if(records.some(r=>{
        const target=r.target.nodeType===1?r.target:r.target.parentElement;
        if(!target||adaptiveLayer.contains(target))return false;
        if(r.type==='childList'){
          // Ignore the typewriter/carousel's decorative text churn; size
          // changes are already covered by ResizeObserver.
          if(target.closest('.tw-wrapper,.home-banner,.hero-marquee'))return false;
          return true;
        }
        if(r.type==='characterData')return !!target.closest('.or-native-x-slot');
        if(['hidden','src','open'].includes(r.attributeName))return true;
        if(r.attributeName==='style')return target.matches('.or-native-x-grid,.or-native-x-slot');
        return r.attributeName==='class'&&target.matches(sideSections+',.or-native-x-grid,.or-native-x-slot,details');
      }))scheduleAdaptive();
    }).observe(homeMain,{childList:true,subtree:true,attributes:true,characterData:true,attributeFilter:['class','style','hidden','src','open']});
    homeMain.addEventListener('load',scheduleAdaptive,true);
    lastViewport=document.documentElement.clientWidth+':'+document.documentElement.clientHeight;
    addEventListener('resize',viewportChanged,{passive:true});
    addEventListener('load',scheduleAdaptive,{once:true});
    document.fonts?.ready?.then(scheduleAdaptive);
    // Preserve the exact New York Times creative, placement, and destination.
    const nyt=document.querySelector('#homepage-nyt-ad a[href]');
    if(nyt){
      const href=nyt.getAttribute('href');
      if(href && !href.startsWith('/link/') && !href.startsWith('https://openrockets.com/link/'))nyt.href=adLink(nyt.href);
    }
  }

  function updateHomeRail(slot) {
    if (!adaptiveSlots.includes(slot)) return;
    slot.dataset.orAdaptivePlaced='false';
    const image=slot.querySelector('.or-ad-image,.or-promo-thumbnail');
    if(image){
      image.loading='eager';
      image.addEventListener('load',scheduleAdaptive,{once:true});
      image.decode?.().then(scheduleAdaptive).catch(()=>{});
    }
    scheduleAdaptive();
  }

  function collectBlockers() {
    const result=[];
    const add=el=>{
      if(adaptiveLayer.contains(el)||!visible(el))return;
      const r=el.getBoundingClientRect();
      if(r.width>1&&r.height>1)result.push(r);
    };
    for(const el of homeMain.querySelectorAll(controlSelector))add(el);
    // Painted cards and panels are not empty space even if their text fits
    // within a smaller rectangle. Keep such backgrounds unobstructed.
    for(const el of homeMain.querySelectorAll('.section-container>div,.or-native-x-grid>*,.homepage-group-card,.partner-box,.or-card,.home-banner,.merch-rework,.or-groups-ribbon,.or-leafcloud-sponsor')){
      if(!visible(el))continue;
      const s=getComputedStyle(el);
      if(s.backgroundImage!=='none'||!['transparent','rgba(0, 0, 0, 0)'].includes(s.backgroundColor)||parseFloat(s.borderTopWidth)>0||el.matches('.home-banner,.merch-rework,.or-groups-ribbon,.or-leafcloud-sponsor'))add(el);
    }
    // Real background artwork and independently painted cards are occupied
    // even where a wrapper has no text or img element. Ignore only known
    // decorative section patterns, not arbitrary photographic backgrounds.
    for(const el of homeMain.querySelectorAll('section,article,[style],.section-background,.card,.panel,[class*="card"],[class*="panel"]')){
      if(!visible(el)||adaptiveLayer.contains(el))continue;
      const s=getComputedStyle(el),r=el.getBoundingClientRect();
      if(r.width<80||r.height<55)continue;
      const decorative=el.matches('.or-native-x-placement,#maple-live-section')&&s.backgroundImage.startsWith('url("data:image/svg+xml,');
      if(s.backgroundImage.includes('url(')&&!decorative)add(el);
      else if(el.matches('article,.card,.panel,[class*="card"],[class*="panel"]')&&!el.matches('.or-native-x-grid')&&(!['transparent','rgba(0, 0, 0, 0)'].includes(s.backgroundColor)||parseFloat(s.borderTopWidth)>0))add(el);
    }
    // Also account for unwrapped text (including div/span captions), rather
    // than assuming whitespace based solely on a few element class names.
    const walker=document.createTreeWalker(homeMain,NodeFilter.SHOW_TEXT);
    const range=document.createRange();
    let node;
    while((node=walker.nextNode())){
      const el=node.parentElement;
      if(!node.nodeValue.trim()||!el||el.closest('script,style,noscript,template')||el.closest(controlSelector)||!visible(el))continue;
      range.selectNodeContents(node);
      for(const r of range.getClientRects())if(r.width>1&&r.height>1)result.push(r);
    }
    return result;
  }

  // Split a measured rail/column into true vertical gaps. Only blockers that
  // intersect that lane matter; the ad will be rechecked against all of them.
  function laneGaps(lane, blockers, minHeight) {
    const hits=blockers.filter(b=>b.left<lane.right+minClearance && b.right>lane.left-minClearance &&
      b.bottom>lane.top && b.top<lane.bottom).sort((a,b)=>a.top-b.top);
    const gaps=[];let cursor=lane.top;
    for(const hit of hits){
      const end=Math.min(lane.bottom,hit.top-minClearance);
      if(end-cursor>=minHeight)gaps.push(rect(lane.left,cursor,lane.right,end));
      cursor=Math.max(cursor,hit.bottom+minClearance);
      if(cursor>=lane.bottom)break;
    }
    if(lane.bottom-cursor>=minHeight)gaps.push(rect(lane.left,cursor,lane.right,lane.bottom));
    return gaps;
  }

  function placeAdaptive() {
    if (!adaptiveLayer?.isConnected) return;
    const active=adaptiveSlots.filter(slot=>!slot.hidden && slot.firstElementChild);
    if(!active.length)return;
    if(viewportTimer)return;
    const main=homeMain.getBoundingClientRect(),layer=adaptiveLayer.getBoundingClientRect();
    const vw=document.documentElement.clientWidth,mobile=vw<=760;
    const minWidth=96,minHeight=70,maxWidth=mobile?200:255,maxImage=vw<=768?200:260;
    const candidates=[],blockers=collectBlockers(),used=[];
    const viewportBounds=rect(0,main.top,vw,main.bottom);
    function addLane(l,t,r,b,kind,section,priority){
      const lane=rect(Math.max(viewportBounds.left+8,l),Math.max(main.top+8,t),Math.min(vw-8,r),Math.min(main.bottom-8,b));
      if(lane.width<minWidth||lane.height<minHeight)return;
      for(const gap of laneGaps(lane,blockers,minHeight)){
        // Keep independent choices within long rails, without allowing a dense
        // continuous column of advertising.
        for(let y=gap.top;y+minHeight<=gap.bottom;y+=320){
          candidates.push({...rect(gap.left,y,gap.right,Math.min(gap.bottom,y+290)),kind,section,priority});
          if(kind==='tweet-gap')break;
        }
      }
    }
    const grids=[...homeMain.querySelectorAll('.or-native-x-grid')];
    for(const [i,grid] of grids.entries()){
      observe(grid);
      if(!visible(grid))continue;
      const g=grid.getBoundingClientRect();
      const cardEls=[...grid.querySelectorAll(':scope > .or-native-x-slot')].filter(visible);
      for(const el of cardEls)observe(el);
      if(!cardEls.length)continue;
      const cards=cardEls.map(el=>el.getBoundingClientRect());
      // Use actual measured widths and positions, and infer empty masonry
      // lanes only if the measured card fits the expected grid packing.
      const width=cards[0].width;
      const nominalGap=mobile?10:22;
      const count=Math.max(1,Math.min(6,Math.round((g.width+nominalGap)/(width+nominalGap))));
      const stride=count>1?(g.width-width)/(count-1):width;
      const lanes=[];
      for(let col=0;col<count;col++){
        const x=g.left+col*stride;
        lanes.push([x,x+width]);
      }
      // Also honor a measured lane if layout differs from nominal masonry.
      for(const card of cards)if(!lanes.some(([x])=>Math.abs(card.left-x)<4))lanes.push([card.left,card.right]);
      for(const [left,right] of lanes){
        addLane(left+5,g.top+4,Math.min(right-5,g.right),g.bottom-5,'tweet-gap','x-'+i,5);
      }
    }
    // Look for the actual center-content rectangle, not fixed sidebars. A
    // fluid full-width section with no central bounds is safely skipped.
    const sections=[...homeMain.querySelectorAll(sideSections)];
    for(const [i,section] of sections.entries()){
      observe(section);
      if(!visible(section))continue;
      const background=getComputedStyle(section).backgroundImage;
      // These specific homepage sections use decorative, embedded geometric
      // SVG backgrounds. They are not photographs or content; their empty
      // margins are valid ad space. Other image-backed sections remain excluded.
      const decorative=section.matches('.or-native-x-placement,#maple-live-section')&&background.startsWith('url("data:image/svg+xml,');
      if(background!=='none'&&!decorative)continue;
      const b=section.getBoundingClientRect();
      let inner=[...section.querySelectorAll(':scope > .section-container,:scope > .maple-live-shell,:scope > .community-forum-wrap,:scope > .partners-wrap,:scope > .or-container,:scope > .zp-container,:scope > .or-native-x-grid,:scope > .licenseu18-wrap')].filter(visible);
      if(inner.length===1 && inner[0].matches('.section-container')){
        const container=inner[0];const c=container.getBoundingClientRect();
        const children=[...container.children].filter(x=>!x.matches('style,script,aside[data-openrockets-ad]')&&visible(x));
        if(children.length && c.width>b.width-2*minWidth){
          const narrowed=children.filter(el=>el.getBoundingClientRect().width<c.width-30);
          if(narrowed.length===children.length)inner=children;
        }
      }
      // Some sections use full-width wrappers even though the actual
      // content is centered. Scan the outer rails against painted blockers.
      // Never infer whitespace solely from the wrapper's width.
      const edgeWidth=Math.min(255,Math.floor(vw*.20));
      if(!mobile && section.matches('.or-native-x-placement,.hero-section-container,.section,#maple-live-section,#or-homepage-groups-intro,.anthropic-section,.or-section,.community-forum-section,.blog-slider')){
        addLane(Math.max(8,b.left+8),b.top+12,Math.min(b.right,b.left+edgeWidth),b.bottom-12,'left-rail','s-'+i,3);
        addLane(Math.max(b.left,b.right-edgeWidth),b.top+12,Math.min(vw-8,b.right-8),b.bottom-12,'right-rail','s-'+i,3);
      }
      if(!inner.length)continue;
      const content=inner.map(el=>el.getBoundingClientRect());
      const left=Math.min(...content.map(r=>r.left)),right=Math.max(...content.map(r=>r.right));
      addLane(Math.max(8,b.left+10),b.top+10,left-minClearance,b.bottom-10,'left-rail','s-'+i,3);
      addLane(right+minClearance,b.top+10,Math.min(vw-8,b.right-10),b.bottom-10,'right-rail','s-'+i,3);
    }
    // General free-space discovery: use measured content rectangles across the
    // full width of each safe section, not only fixed left/right lanes.
    // Candidate lanes begin at real rectangle edges or a coarse scan position.
    // The final rendered creative must still pass every collision check.
    const generic=[];
    const scanRegions=[...new Set([...homeMain.children,...sections,...grids])].filter(el=>{
      if(!visible(el)||el.matches('script,style,aside,footer,header,nav,[data-openrockets-ad],#homepage-nyt-ad'))return false;
      if(el.matches('.merch-rework,.hero-section-container:first-child'))return false;
      const style=getComputedStyle(el);
      return style.backgroundImage==='none'||(el.matches('.or-native-x-placement,#maple-live-section')&&style.backgroundImage.startsWith('url("data:image/svg+xml,'));
    });
    for(const [i,region] of scanRegions.entries()){
      const b=region.getBoundingClientRect();
      const left=Math.max(8,Math.ceil(b.left+8)),right=Math.min(vw-8,Math.floor(b.right-8));
      const top=Math.max(main.top+8,b.top+12),bottom=Math.min(main.bottom-8,b.bottom-12);
      if(right-left<minWidth||bottom-top<minHeight)continue;
      const local=blockers.filter(x=>x.bottom>top&&x.top<bottom&&x.right>left&&x.left<right);
      if(!local.length)continue; // not an empty decorative section
      const starts=new Set([left]);
      for(let x=left;x<=right-minWidth;x+=Math.max(44,Math.floor((right-left)/28)))starts.add(x);
      for(const x of local){
        if(x.right+minClearance>=left&&x.right+minClearance<=right-minWidth)starts.add(Math.ceil(x.right+minClearance));
        if(x.left-minClearance-minWidth>=left&&x.left-minClearance-minWidth<=right-minWidth)starts.add(Math.floor(x.left-minClearance-minWidth));
      }
      // Restrict the number of lanes for sections with many text fragments.
      const positions=[...starts].sort((a,b)=>a-b).filter((x,j,a)=>j===0||x-a[j-1]>=7);
      const widths=[96,144,200,Math.min(maxWidth,255)].filter((x,j,a)=>a.indexOf(x)===j);
      const regionCandidates=[];
      for(const x of positions)for(const width of widths){
        if(x+width>right)continue;
        for(const gap of laneGaps(rect(x,top,x+width,bottom),local,minHeight)){
          const h=Math.min(290,gap.height);
          if(h<minHeight)continue;
          regionCandidates.push({...rect(x,gap.top,x+width,gap.top+h),kind:'free-gap',section:'free-'+i,priority:4});
        }
      }
      // Keep spatially distinct gaps; do not let one broad empty region crowd
      // out smaller ones elsewhere. At least one choice per vertical band.
      regionCandidates.sort((a,b)=>b.width*b.height-a.width*a.height||a.top-b.top);
      const chosen=[];
      for(const c of regionCandidates){
        if(chosen.some(p=>Math.abs(p.left-c.left)<45&&Math.abs(p.top-c.top)<65))continue;
        chosen.push(c);
        if(chosen.length>=18)break;
      }
      generic.push(...chosen);
    }
    candidates.push(...generic);
    const fits=r=>!blockers.some(b=>intersects(r,b,4))&&!used.some(b=>intersects(r,b,18));
    const usedSections=new Map();
    const sorted=candidates.sort((a,b)=>a.top-b.top||b.priority-a.priority||b.width*b.height-a.width*a.height);
    for(const slot of active){
      // A hidden layout slot is measurable but remains invisible until the
      // exact dimensions have passed collision checks.
      slot.dataset.orAdaptivePlaced='false';
      const photo=slot.querySelector('.or-ad-image');
      const promo=slot.querySelector('.or-promo-frame');
      const fallback=slot.querySelector('.or-ad-fallback');
      if(photo && (!photo.complete||!photo.naturalWidth) && !fallback)continue;
      if(!photo&&!promo)continue;
      const isExtra=slot.dataset.orEditorialExtra==='true';
      if(isExtra&&!promo)continue;
      // Extra magazine cards use only lower-page gaps, not a newly created row.
      const lowerPage=main.top+main.height*.52;
      let best=null;
      const measured=new Map();
      for(const c of sorted){
        // At most one ad per measured rail/section or tweet section; other
        // available space remains empty rather than crowding real content.
        const key=c.section+':'+c.kind;
        if(isExtra&&c.top<lowerPage)continue;
        if((usedSections.get(key)||0)>=(c.kind==='tweet-gap'||c.kind==='free-gap'?2:1))continue;
        let width=Math.floor(Math.min(c.width,maxWidth));
        if(photo && photo.naturalWidth && !fallback){
          const ratio=photo.naturalWidth/photo.naturalHeight;
          width=Math.floor(Math.min(width,Math.min(maxImage,c.height-37)*ratio));
          if(width<minWidth || width/ratio<26)continue;
        }
        if(width<minWidth||(promo&&!isExtra&&width<150))continue;
        const imageCap=Math.floor(Math.min(maxImage,c.height-37));
        const sizeKey=width+':'+imageCap;
        let height=measured.get(sizeKey);
        if(height===undefined){
          slot.style.setProperty('--or-adaptive-width',width+'px');
          slot.style.setProperty('--or-adaptive-image-height',imageCap+'px');
          height=Math.ceil(slot.getBoundingClientRect().height);
          measured.set(sizeKey,height);
        }
        if(height<50||height>c.height)continue;
        const left=Math.round(c.left+(c.width-width)/2),top=Math.ceil(c.top);
        const box=rect(left,top,left+width,top+height);
        if(!fits(box))continue;
        const score=width*height+c.priority*7000+(isExtra?(top-main.top)*8:-(top-main.top)*35);
        if(!best||score>best.score)best={box,c,width,height,score,key};
      }
      if(!best){slot.dataset.orAdaptivePlaced='false';continue;}
      const {box,c,width,key}=best;
      slot.style.setProperty('--or-adaptive-width',width+'px');
      slot.style.setProperty('--or-adaptive-image-height',Math.floor(Math.min(maxImage,c.height-37))+'px');
      slot.style.left=Math.round(box.left-layer.left)+'px';
      slot.style.top=Math.round(box.top-layer.top)+'px';
      const actual=slot.getBoundingClientRect();
      // Final exact check using the rendered card, including its label/badge.
      if(actual.width>width+1||actual.height>c.height+1||!fits(actual)||
         actual.left<c.left-1||actual.right>c.right+1||actual.top<c.top-1||actual.bottom>c.bottom+1){
        slot.dataset.orAdaptivePlaced='false';continue;
      }
      used.push(actual);usedSections.set(key,(usedSections.get(key)||0)+1);
      slot.dataset.orAdaptiveKind=c.kind;
      slot.dataset.orAdaptiveSection=c.section;
      slot.dataset.orAdaptivePlaced='true';
    }
    adaptiveLayer.dataset.candidateCount=String(candidates.length);
    adaptiveLayer.dataset.placedCount=String(used.length);
  }

  prepareHomepageSlots();

  function fillSlot(slot, ads, startIndex, loading = 'lazy') {
    let attempts = 0, generation=0;
    function renderNext() {
      const current=++generation;
      if (attempts >= ads.length) {
        slot.hidden = true;
        slot.replaceChildren();
        updateHomeRail(slot);
        return;
      }
      const fallbackIndex = homeMain && attempts >= 2 ? ads.findIndex(item=>item.fallback) : -1;
      const ad = ads[fallbackIndex>=0 ? fallbackIndex+(attempts%Math.max(1,ads.length-fallbackIndex)) : (startIndex + attempts) % ads.length];
      attempts += 1;
      const card = ad.type === 'article' ? createArticlePromo(ad) : createAdContents(ad);
      const image = card.querySelector('.or-ad-image, .or-promo-thumbnail');
      image.loading = loading;
      const show=()=>{
        if(current!==generation)return;
        slot.replaceChildren(card);
        slot.hidden=false;
        updateHomeRail(slot);
      };
      // Keep an existing visible sponsor while a replacement is decoded.
      // A network stall must not empty an otherwise valid placement.
      if(homeMain&&!ad.fallback&&slot.firstElementChild){
        let timer=0,settled=false;
        const finish=(ok)=>{
          if(settled||current!==generation)return;
          settled=true; clearTimeout(timer);
          if(ok)show();else renderNext();
        };
        image.addEventListener('load',()=>finish(image.naturalWidth>0),{once:true});
        image.addEventListener('error',()=>finish(false),{once:true});
        timer=setTimeout(()=>finish(image.complete&&image.naturalWidth>0),3500);
        if(image.complete)finish(image.naturalWidth>0);
      }else{
        if(!ad.fallback)image.addEventListener('error',()=>{
          if(current===generation&&slot.contains(card))renderNext();
        },{once:true});
        show();
      }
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

  // An immediately available, first-party footer is retained while remote
  // campaign inventory loads. The footer never depends on third-party requests.
  if(homeMain){
    const backup=fallbackSponsors();
    const footer=slots.find(slot=>slot.dataset.orHomeBottom==='true');
    if(footer)fillSlot(footer,backup,0,'eager');
    adaptiveSlots.filter(slot=>!editorialSlots.includes(slot)).forEach((slot,index)=>fillSlot(slot,backup,index%backup.length,'eager'));
  }

  // The three aligned route cards are wide banners. Preview only a bounded
  // set of approved creatives, and avoid portrait/tiny artwork that cannot
  // be read within the agreed 260px height cap. Never crop or stretch it.
  async function fillAlignedRoute(ads, articles) {
    const brand = ad => {
      try { return new URL(ad.linkUrl).hostname.replace(/^www\./, ''); }
      catch { return ad.linkUrl; }
    };
    const candidates = await Promise.all(ads.slice(0,24).map(ad => new Promise(resolve => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      let done = false;
      const finish = ok => {
        if(done)return;
        done = true;
        clearTimeout(timer);
        const ratio=img.naturalWidth/Math.max(1,img.naturalHeight);
        resolve(ok && img.naturalWidth>=320 && ratio>=1.15 ? {ad,ratio} : null);
      };
      const timer=setTimeout(()=>finish(false),3000);
      img.onload=()=>finish(true);
      img.onerror=()=>finish(false);
      img.src=ad.imageUrl;
      if(img.complete)finish(img.naturalWidth>0);
    })));
    const usable=candidates.filter(Boolean)
      .sort((a,b)=>Math.abs(Math.log(a.ratio/1.65))-Math.abs(Math.log(b.ratio/1.65)))
      .map(x=>x.ad);
    const inventory=[...usable,...fallbackSponsors()];
    const distinct=[], brands=new Set();
    for(const ad of inventory){
      const key=brand(ad);
      if(brands.has(key))continue;
      brands.add(key);
      distinct.push(ad);
    }
    const left=distinct[0], right=distinct[1];
    const choicesFor=(first,other)=>first?[first,...inventory.filter(ad=>ad.imageUrl!==first.imageUrl&&brand(ad)!==brand(other||{}))]:inventory;
    if(slots[0]&&left)fillSlot(slots[0],choicesFor(left,right),0,'eager');
    if(slots[1]){
      if(articles.length)fillSlot(slots[1],articles,0,'eager');
      else if(distinct[2])fillSlot(slots[1],choicesFor(distinct[2],left),0,'eager');
    }
    if(slots[2]&&right)fillSlot(slots[2],choicesFor(right,left),0,'eager');
  }

  Promise.allSettled([loadAcceptedAds(), loadArticlePromos(), loadSponsorAds()]).then(async ([adResult, articleResult, sponsorResult]) => {
    const ads = [...(sponsorResult.status === 'fulfilled' ? sponsorResult.value : []), ...(adResult.status === 'fulfilled' ? adResult.value : [])];
    const articles = articleResult.status === 'fulfilled' ? articleResult.value : [];
    for (const result of [adResult, articleResult, sponsorResult]) {
      if (result.status === 'rejected') console.warn('[OpenRockets Ads]', result.reason);
    }
    if(alignedRoute){
      await fillAlignedRoute(ads,articles);
      return;
    }
    const promos = mixPromos(ads, articles);
    if(homeMain){
      // Prefer the real campaign feed; a local sponsor card remains as a final
      // fallback if a provider times out or all remote creatives fail.
      const pool=[...promos,...fallbackSponsors()];
      slots.forEach((slot,index)=>{
        const start=promos.length?index%promos.length:index%pool.length;
        fillSlot(slot,pool,start,'eager');
      });
      // Use different published magazine stories from those already assigned
      // to normal slots, and never substitute a sponsor into an editorial slot.
      const normalUrls=new Set(pool.slice(0,slots.length).map(p=>p.linkUrl));
      const scienceTopic=/astronom|telescope|interstellar|mathemat|riemann|physics|scientific|space|encryption|STEM|cognitive|computer|algorithm/i;
      const extraArticles=articles.filter(article=>!normalUrls.has(article.linkUrl))
        .sort((a,b)=>Number(scienceTopic.test(b.title))-Number(scienceTopic.test(a.title)));
      editorialSlots.forEach((slot,index)=>{
        const choices=extraArticles.filter((_,i)=>i%editorialSlots.length===index);
        if(choices.length)fillSlot(slot,choices,0,'eager');
      });
    }else if (promos.length) slots.forEach((slot, index) => fillSlot(slot, promos, index));
    if (!homeMain && ads.length && document.getElementById('homepage-advertisement')) setupVignette(ads);
  });
})();
