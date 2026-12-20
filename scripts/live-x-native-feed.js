(() => {
  const WIDGET_ID = "739491f1-b20f-438a-837a-73fb487ee5f2";
  const MAX_POSTS = 100;
  const INITIAL_PER_SECTION = 6;
  const MOBILE_INITIAL_PER_SECTION = 4;
  const mobileLayout = window.matchMedia("(max-width: 760px)");
  const CORE_URL = "https://core.service.elfsight.com";
  const DATA_URL = "https://widget-data.service.elfsight.com";

  const grids = Array.from(document.querySelectorAll(".or-native-x-grid[data-or-x-grid]"));
  if (!grids.length) return;

  const sameHandle = (value) =>
    String(value || "").replace(/^@/, "").toLowerCase() === "maplelicense";

  const isAllowedPost = (post) => {
    if (!post) return false;
    const author = post?.author?.username;
    if (author && !sameHandle(author)) return false;
    if (post?.type === "reply" || post?.extra?.inReplyTo) return false;
    if (post?.type === "repost" || post?.extra?.repost) return false;
    return true;
  };

  const postKey = (post) => {
    const status = String(post?.link || "").match(/\/status\/(\d+)/);
    return status ? status[1] : String(post?.vendorId || post?.id || "");
  };

  const uniquePosts = (posts) => {
    const seen = new Set();
    return (posts || []).filter((post) => {
      const id = postKey(post);
      if (!id || seen.has(id) || !isAllowedPost(post)) return false;
      seen.add(id);
      return true;
    }).slice(0, MAX_POSTS);
  };

  const postUrl = (post) => {
    const direct = post?.link;
    if (direct) return String(direct).replace("https://www.x.com/", "https://x.com/");
    const user = post?.author?.username || "maplelicense";
    const id = post?.vendorId || post?.id;
    return id ? `https://x.com/${user}/status/${id}` : "";
  };

  const loadBoot = async (signal) => {
    const params = new URLSearchParams({
      w: WIDGET_ID,
      page: window.location.origin + window.location.pathname
    });
    const response = await fetch(`${CORE_URL}/p/boot/?${params.toString()}`, {
      credentials: "include",
      signal,
      mode: "cors",
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`Elfsight boot failed: ${response.status}`);
    const json = await response.json();
    const widget = json?.data?.widgets?.[WIDGET_ID]?.data;
    if (!widget?.public_widget_token) throw new Error("Elfsight public widget token unavailable");
    return widget;
  };

  const fetchLivePosts = async () => {
    const signal = AbortSignal.timeout(5500);
    const widget = await loadBoot(signal);
    const account = widget?.settings?.account;
    if (!account?.pid) throw new Error("MAPLE X source PID unavailable");

    const filters = [
      { type: "exclude", post_type: "reply" },
      { type: "exclude", post_type: "repost" }
    ];

    const source = encodeURIComponent(JSON.stringify({ pid: account.pid, filters }));
    const url = `${DATA_URL}/api/posts?sources[]=${source}&sort=date&limit=${MAX_POSTS}&offset=0`;
    const response = await fetch(url, {
      signal,
      mode: "cors",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "x-widget-token": widget.public_widget_token
      }
    });
    if (!response.ok) throw new Error(`Live X feed failed: ${response.status}`);
    const json = await response.json();
    if (json?.code !== 200 || !Array.isArray(json?.payload)) {
      throw new Error("Live X feed returned invalid data");
    }
    return uniquePosts(json.payload);
  };

  const fetchCachedPosts = async () => {
    for (const url of [
      `data/x-feed.json?v=${Date.now()}`,
      "vendor/widget-data.service.elfsight.com/cd83495a57827136__posts.json"
    ]) {
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) continue;
        const json = await response.json();
        const posts = Array.isArray(json?.posts) ? json.posts : json?.payload;
        const clean = uniquePosts(posts);
        if (clean.length) return clean;
      } catch (_) {}
    }
    return [];
  };

  const svg = (path, className = "") => {
    const ns = "http://www.w3.org/2000/svg";
    const node = document.createElementNS(ns, "svg");
    node.setAttribute("viewBox", "0 0 24 24");
    node.setAttribute("aria-hidden", "true");
    if (className) node.setAttribute("class", className);
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", path);
    p.setAttribute("fill", "currentColor");
    node.appendChild(p);
    return node;
  };

  const verifiedIcon = () => {
    const span = document.createElement("span");
    span.className = "or-x-inline-verified";
    span.setAttribute("aria-label", "Verified");
    span.appendChild(svg("M20.396 11c0-1.278-1.006-2.282-1.906-3.09.098-1.206-.175-2.566-1.128-3.518-.952-.952-2.31-1.225-3.516-1.127C13.036 2.366 12.033 1.36 10.754 1.36S8.472 2.366 7.664 3.265c-1.207-.098-2.566.175-3.518 1.127-.952.952-1.225 2.312-1.127 3.518-.9.808-1.906 1.812-1.906 3.09s1.006 2.282 1.906 3.09c-.098 1.206.175 2.566 1.127 3.518.952.952 2.311 1.225 3.518 1.127.808.9 1.812 1.905 3.09 1.905s2.282-1.006 3.092-1.905c1.206.098 2.564-.175 3.516-1.127.953-.952 1.226-2.312 1.128-3.518.9-.808 1.906-1.812 1.906-3.09Zm-11.3 4.047-3.11-3.11 1.414-1.414 1.696 1.696 4.41-4.41 1.414 1.414-5.824 5.824Z"));
    return span;
  };

  const linkifyCaption = (text) => {
    const fragment = document.createDocumentFragment();
    const cleaned = String(text || "").replace(/https:\/\/t\.co\/\S+/g, "").trim();
    const pattern = /(@[A-Za-z0-9_]+|https?:\/\/\S+)/g;
    let last = 0;

    cleaned.replace(pattern, (match, _group, offset) => {
      if (offset > last) fragment.append(document.createTextNode(cleaned.slice(last, offset)));

      const anchor = document.createElement("a");
      anchor.className = "or-x-inline-link";
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.textContent = match;
      anchor.href = match.startsWith("@") ? `https://x.com/${match.slice(1)}` : match;
      fragment.append(anchor);
      last = offset + match.length;
      return match;
    });

    if (last < cleaned.length) fragment.append(document.createTextNode(cleaned.slice(last)));
    return fragment;
  };

  const mediaUrl = (media) =>
    media?.standard?.url || media?.original?.url || media?.thumbnail?.url || null;

  const collectMedia = (post, includeNested = false) => {
    const urls = [];
    const seen = new Set();

    const add = (items) => {
      (items || []).forEach((media) => {
        const url = mediaUrl(media);
        if (!url || seen.has(url)) return;
        seen.add(url);
        urls.push(url);
      });
    };

    add(post?.media);

    // Some providers represent a reposted/embedded status as a nested object.
    if (post?.extra?.repost && typeof post.extra.repost === "object") {
      add(post.extra.repost.media);
    }

    if (includeNested && post?.extra?.quoted) {
      add(post.extra.quoted.media);
      if (post.extra.quoted?.extra?.repost && typeof post.extra.quoted.extra.repost === "object") {
        add(post.extra.quoted.extra.repost.media);
      }
      if (post.extra.quoted?.extra?.quoted) add(post.extra.quoted.extra.quoted.media);
    }

    return urls;
  };

  const appendMedia = (container, urls, className) => {
    urls.forEach((url) => {
      const img = document.createElement("img");
      img.className = className;
      img.src = url;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      // A removed or unavailable social image should never leave a broken image box.
      img.addEventListener("error", () => img.remove(), { once: true });
      container.appendChild(img);
    });
  };

  const buildAuthor = (author, compact = false) => {
    const row = document.createElement("div");
    row.className = compact ? "or-x-author or-x-author--compact" : "or-x-author";

    if (author?.profilePictureUrl) {
      const avatar = document.createElement("img");
      avatar.className = "or-x-avatar";
      avatar.src = String(author?.username || '').toLowerCase() === 'openrockets'
        ? new URL('v/openrockets.png', document.baseURI).href : author.profilePictureUrl;
      avatar.alt = "";
      avatar.loading = "lazy";
      avatar.decoding = "async";
      avatar.addEventListener("error", () => {
        const fallback = document.createElement("span");
        fallback.className = "or-x-avatar or-x-avatar-initial";
        fallback.setAttribute("aria-hidden", "true");
        if (String(author?.username || "").toLowerCase() === "openrockets") {
          const brand = document.createElement("img");
          brand.src = new URL("v/openrockets.png", document.baseURI).href;
          brand.alt = "";
          brand.addEventListener("error", () => { brand.remove(); fallback.textContent = "OR"; }, { once: true });
          fallback.appendChild(brand);
        } else {
          fallback.textContent = (author?.name || author?.username || "OR").trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
        }
        avatar.replaceWith(fallback);
      }, { once: true });
      row.appendChild(avatar);
    }

    const identity = document.createElement("div");
    identity.className = "or-x-identity";

    const nameLine = document.createElement("div");
    nameLine.className = "or-x-name-line";

    const name = document.createElement("strong");
    name.className = "or-x-display-name";
    name.textContent = author?.name || author?.username || "OpenRockets";
    nameLine.append(name, verifiedIcon());

    const handleLine = document.createElement("div");
    handleLine.className = "or-x-handle-line";

    const handle = document.createElement("span");
    handle.className = "or-x-handle";
    handle.textContent = `@${author?.username || "openrockets"}`;
    handleLine.appendChild(handle);

    if (!compact) {
      const separator = document.createElement("span");
      separator.className = "or-x-handle-separator";
      separator.textContent = "·";

      const follow = document.createElement("a");
      follow.className = "or-x-follow";
      follow.href = `https://x.com/${author?.username || "openrockets"}`;
      follow.target = "_blank";
      follow.rel = "noopener noreferrer";
      follow.textContent = "Follow";

      handleLine.append(separator, follow);
    }

    identity.append(nameLine, handleLine);
    row.appendChild(identity);
    return row;
  };

  const buildQuotedPost = (quoted) => {
    if (!quoted) return null;

    const box = document.createElement("a");
    box.className = "or-x-quote";
    box.href = postUrl(quoted);
    box.target = "_blank";
    box.rel = "noopener noreferrer";

    box.appendChild(buildAuthor(quoted.author, true));

    if (quoted.caption) {
      const copy = document.createElement("div");
      copy.className = "or-x-quote-copy";
      copy.appendChild(linkifyCaption(quoted.caption));
      box.appendChild(copy);
    }

    appendMedia(box, collectMedia(quoted, true), "or-x-quote-media");

    return box;
  };

  const buildPost = (post) => {
    const url = postUrl(post);
    if (!url) return null;

    const card = document.createElement("article");
    card.className = "or-x-card";

    const head = document.createElement("div");
    head.className = "or-x-card-head";
    head.appendChild(buildAuthor(post.author));

    const twitter = document.createElement("a");
    twitter.className = "or-twitter-brand";
    twitter.href = url;
    twitter.target = "_blank";
    twitter.rel = "noopener noreferrer";
    twitter.setAttribute("aria-label", "Open this post on Twitter");
    const twitterIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    twitterIcon.setAttribute("viewBox", "0 0 16 16");
    twitterIcon.setAttribute("aria-hidden", "true");
    twitterIcon.setAttribute("focusable", "false");
    const twitterPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    twitterPath.setAttribute("d", "M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0 0 16 3.542a6.658 6.658 0 0 1-1.889.518 3.301 3.301 0 0 0 1.447-1.817 6.533 6.533 0 0 1-2.087.793A3.286 3.286 0 0 0 7.875 6.03a9.325 9.325 0 0 1-6.767-3.429 3.289 3.289 0 0 0 1.018 4.382A3.323 3.323 0 0 1 .64 6.575v.045a3.288 3.288 0 0 0 2.632 3.218 3.203 3.203 0 0 1-.865.115 3.23 3.23 0 0 1-.614-.057 3.283 3.283 0 0 0 3.067 2.28A6.588 6.588 0 0 1 .78 13.58a6.32 6.32 0 0 1-.78-.045A9.344 9.344 0 0 0 5.026 15");
    twitterIcon.appendChild(twitterPath);
    twitter.appendChild(twitterIcon);
    head.appendChild(twitter);
    card.appendChild(head);

    const bodyLink = document.createElement("a");
    bodyLink.className = "or-x-card-body";
    bodyLink.href = url;
    bodyLink.target = "_blank";
    bodyLink.rel = "noopener noreferrer";

    const text = document.createElement("div");
    text.className = "or-x-card-copy";
    text.appendChild(linkifyCaption(post.caption));
    bodyLink.appendChild(text);

    const quoted = buildQuotedPost(post.extra?.quoted);
    if (quoted) bodyLink.appendChild(quoted);

    appendMedia(bodyLink, collectMedia(post, false), "or-x-media");

    card.appendChild(bodyLink);

    const actions = document.createElement("div");
    actions.className = "or-x-actions";

    const likes = document.createElement("span");
    likes.className = "or-x-action or-x-action--likes";
    likes.appendChild(svg("M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"));
    const likeCount = document.createElement("span");
    likeCount.textContent = String(post.likesCount || 0);
    likes.appendChild(likeCount);

    const replies = document.createElement("a");
    replies.className = "or-x-action";
    replies.href = url;
    replies.target = "_blank";
    replies.rel = "noopener noreferrer";
    replies.appendChild(svg("M20 2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4l4 4 4-4h4a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"));
    const replyText = document.createElement("span");
    replyText.textContent = "Reply";
    replies.appendChild(replyText);

    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "or-x-action or-x-copy";
    copy.appendChild(svg("M3.9 12c0-2.8 2.3-5.1 5.1-5.1h3v2H9a3.1 3.1 0 1 0 0 6.2h3v2H9A5.1 5.1 0 0 1 3.9 12Zm6.1 1v-2h4v2h-4Zm5-6.1h-3v-2h3a5.1 5.1 0 0 1 0 10.2h-3v-2h3a3.1 3.1 0 1 0 0-6.2Z"));
    const copyText = document.createElement("span");
    copyText.textContent = "Copy link to post";
    copy.appendChild(copyText);
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(url);
        copyText.textContent = "Copied";
        setTimeout(() => { copyText.textContent = "Copy link to post"; }, 1400);
      } catch (_) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    });

    actions.append(likes, replies, copy);
    card.appendChild(actions);

    const more = document.createElement("a");
    more.className = "or-x-read-more";
    more.href = url;
    more.target = "_blank";
    more.rel = "noopener noreferrer";
    more.textContent = "Read more on Twitter";
    card.appendChild(more);

    return card;
  };

  const ensureShowMore = (placement, onClick) => {
    let shell = placement.querySelector(".or-native-x-more-shell");
    if (!shell) {
      shell = document.createElement("div");
      shell.className = "or-native-x-more-shell";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "or-native-x-show-more";
      button.textContent = "Show more";
      button.addEventListener("click", onClick);

      shell.appendChild(button);
      placement.appendChild(shell);
    }
    return shell;
  };

  // Measure real rendered heights, distribute each unique card to a shortest
  // column, then retain source order within each column. Repack when images,
  // fonts, or the viewport change, with no rigid row-height gaps.
  const makeMasonry = (grid) => {
    let frame = 0;
    let lastWidth = 0;
    const observed = new Set();
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(pack);
    };
    const observer = new ResizeObserver(schedule);
    const gridObserver = new ResizeObserver(() => {
      if (Math.abs(grid.clientWidth - lastWidth) > 0.5) schedule();
    });
    gridObserver.observe(grid);
    grid.style.setProperty("position", "relative", "important");
    grid.style.setProperty("display", "block", "important");
    grid.style.setProperty("columns", "auto", "important");

    function pack() {
      frame = 0;
      const width = grid.clientWidth;
      if (!width) return;
      lastWidth = width;
      const n = mobileLayout.matches ? 2 : 3;
      const gap = mobileLayout.matches ? 10 : 22;
      const columnWidth = (width - (n - 1) * gap) / n;
      const slots = Array.from(grid.querySelectorAll(":scope > .or-native-x-slot"));
      for (const old of observed) {
        if (!slots.includes(old)) { observer.unobserve(old); observed.delete(old); }
      }
      for (const slot of slots) {
        slot.style.setProperty("position", "absolute", "important");
        slot.style.setProperty("width", `${columnWidth}px`, "important");
        slot.style.setProperty("max-width", "none", "important");
        slot.style.setProperty("margin", "0", "important");
        if (!observed.has(slot)) { observer.observe(slot); observed.add(slot); }
      }
      const measured = slots.map((slot, i) => ({
        slot, i, height: slot.getBoundingClientRect().height
      }));
      const columns = Array.from({length:n}, () => ({height:0, items:[]}));
      // Longest first gives a tighter height balance than ordinary row wrapping.
      for (const item of measured.slice().sort((a,b) => b.height-a.height || a.i-b.i)) {
        const column = columns.reduce((min, next) => next.height < min.height ? next : min);
        column.items.push(item);
        column.height += item.height + gap;
      }
      columns.forEach((column, index) => {
        let y = 0;
        column.items.sort((a,b) => a.i-b.i);
        column.items.forEach(({slot, height}) => {
          slot.style.left = `${index * (columnWidth + gap)}px`;
          slot.style.top = `${y}px`;
          y += height + gap;
        });
      });
      const height = Math.max(0, ...columns.map(col => col.height - gap));
      if (grid.style.height !== `${height}px`) grid.style.height = `${height}px`;
    }
    return {update:schedule};
  };

  const distribute = (posts) => {
    const columns = mobileLayout.matches ? 2 : 3;
    const scale = mobileLayout.matches ? (innerWidth <= 360 ? .62 : .68) : 1;
    const cardWidth = (Math.min(1120, innerWidth - 32) - (columns - 1) * (mobileLayout.matches ? 10 : 22)) / columns;
    const textWidth = Math.max(60, cardWidth - 36 * scale);
    const charsPerLine = Math.max(10, Math.floor(textWidth / (9 * scale)));
    const lines = (caption) => String(caption || "").split("\n").reduce((sum, line) =>
      sum + Math.max(1, Math.ceil(line.length / charsPerLine)), 0);
    const estimate = (post) => {
      let h = 165 * scale + lines(post.caption) * 25 * scale;
      h += collectMedia(post, false).length * Math.min(520 * scale, cardWidth * .78);
      const quote = post.extra?.quoted;
      if (quote) h += 80 * scale + lines(quote.caption) * 20 * scale +
        collectMedia(quote, true).length * Math.min(330 * scale, cardWidth * .78);
      return h;
    };
    const count = mobileLayout.matches ? MOBILE_INITIAL_PER_SECTION : INITIAL_PER_SECTION;
    const initial = posts.slice(0, grids.length * count).map((post, i) => ({post, i, height:estimate(post)}));
    const bins = Array.from({length: grids.length * columns}, () => ({height:0, items:[]}));
    // Spread the estimated work over every available column, then group
    // columns of similar height into the same section to minimise end gaps.
    for (const item of initial.slice().sort((a,b) => b.height-a.height || a.i-b.i)) {
      const bin = bins.reduce((min, next) => next.height < min.height ? next : min);
      bin.items.push(item);
      bin.height += item.height;
    }
    bins.sort((a,b) => a.height-b.height);
    const batches = Array.from({length:grids.length}, (_,i) =>
      bins.slice(i*columns, (i+1)*columns).flatMap(bin => bin.items).sort((a,b) => a.i-b.i));
    batches.sort((a,b) => (a[0]?.i ?? Infinity)-(b[0]?.i ?? Infinity));
    const groups = batches.map(batch => batch.map(item => item.post));
    const initialSizes = groups.map(group => group.length);
    posts.slice(initial.length).forEach((post, index) => groups[index % grids.length].push(post));

    grids.forEach((grid, index) => {
      grid.replaceChildren();
      const placement = grid.closest(".or-native-x-placement");
      if (!placement) return;
      placement.querySelector(".or-native-x-more-shell")?.remove();

      const layout = makeMasonry(grid);
      const group = groups[index];
      let visible = 0;
      let expanded = false;
      const initialCount = () => Math.max(initialSizes[index], mobileLayout.matches ? MOBILE_INITIAL_PER_SECTION : INITIAL_PER_SECTION);

      const append = (amount) => {
        const next = group.slice(visible, visible + amount);
        if (!next.length) return;

        const fragment = document.createDocumentFragment();
        next.forEach((post) => {
          const card = buildPost(post);
          if (card) {
            const slot = document.createElement("div");
            slot.className = "or-native-x-slot";
            slot.dataset.postId = postKey(post);
            slot.appendChild(card);
            fragment.appendChild(slot);
          }
        });

        grid.appendChild(fragment);
        layout.update();
        visible += next.length;

        if (visible >= group.length) {
          placement.querySelector(".or-native-x-more-shell")?.remove();
        }
      };

      const showMore = () => {
        expanded = true;
        append(initialCount());
      };
      const resetInitial = () => {
        if (expanded) return;
        grid.replaceChildren();
        visible = 0;
        placement.querySelector(".or-native-x-more-shell")?.remove();
        const count = initialCount();
        if (group.length > count) ensureShowMore(placement, showMore);
        append(count);
      };
      resetInitial();
      mobileLayout.addEventListener("change", () => { resetInitial(); layout.update(); });
    });
  };

  (async () => {
    const [cached, live] = await Promise.allSettled([fetchCachedPosts(), fetchLivePosts()]);
    const posts = uniquePosts([
      ...(live.status === "fulfilled" ? live.value : []),
      ...(cached.status === "fulfilled" ? cached.value : [])
    ]);
    if (!posts.length && live.status === "rejected") {
      console.warn("Cached and live X feeds are unavailable.", live.reason);
    }

    if (!posts.length) {
      grids.forEach(grid => {
        const link = document.createElement("a");
        link.href = "https://x.com/maplelicense";
        link.textContent = "Read our community updates on X";
        grid.appendChild(link);
      });
      return;
    }
    distribute(posts);
  })();
})();
