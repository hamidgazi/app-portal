/* ==========================================================================
   Ajaib-ul-Quran ma Gharaib-ul-Quran — Shortest-to-Longest Inbox-Zero PWA
   Defensive Bootloader, Lazy Tafsir Bundle, Procedural SFX (Zero Music)
   ========================================================================== */
(function () {
  "use strict";

  const LS_READ = "ajaib_read_v1";
  const LS_STAR = "ajaib_starred_v1";
  const LS_LAST = "ajaib_last_story_v1";
  const LS_POS = "ajaib_pos_v1";
  const LS_THEME = "ajaib_theme_v1";
  const LS_FONT = "ajaib_font_v1";
  const LS_SIZE = "ajaib_size_v1";
  const LS_SPACE = "ajaib_space_v1";
  const LS_ALIGN = "ajaib_align_v1";
  const LS_SFX = "ajaib_sfx_v1";

  const BATCH_SIZE = 24;

  const ALL_SHEETS = ["focus-sheet", "tafsir-sheet", "fihrist-sheet", "prefaces-sheet", "settings-sheet"];

  const state = {
    stories: [],
    prefaces: [],
    byId: new Map(),
    filtered: [],
    renderedCount: 0,
    statusTab: "unread",       // "unread" | "read" | "starred" | "all"
    partFilter: "all",         // "all" | "ajaib" | "gharaib"
    tierFilter: "all",         // "all" | "quick" | "short" | "medium" | "deep"
    sortMode: "shortest",      // "shortest" | "longest" | "book"
    searchQuery: "",
    readSet: new Set(),
    readOrder: [],
    starredSet: new Set(),
    posMap: {},
    lastStoryId: null,
    activeFocusId: null,
    sfxEnabled: true,
    wakeLockWanted: false,
    wakeLockSentinel: null,
    lastScrollTop: 0,
    ignoreAutoHideUntil: 0,
    posSaveTimer: null,
    suppressPop: false,
    tafsirLoadingPromise: null,
    toastTimer: null,
    undoPayload: null,
    resetConfirmTimer: null
  };

  let audioCtx = null;

  function playSfx(freq, dur) {
    if (!state.sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq || 660, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime((freq || 660) * 0.65, audioCtx.currentTime + (dur || 0.045));
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.045));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.045));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normSearch(str) {
    return String(str || "")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[آأإٱ]/g, "ا")
      .replace(/[ىيئ]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/[ةۃھ]/g, "ہ")
      .toLowerCase();
  }

  function persistRead() {
    try {
      localStorage.setItem(LS_READ, JSON.stringify(state.readOrder));
    } catch (e) {}
  }

  function persistStarred() {
    try {
      localStorage.setItem(LS_STAR, JSON.stringify(Array.from(state.starredSet)));
    } catch (e) {}
  }

  function showToast(msg, undoAction) {
    const pill = document.getElementById("toast-pill");
    const msgEl = document.getElementById("toast-message");
    const undoBtn = document.getElementById("btn-toast-undo");
    if (!pill || !msgEl || !undoBtn) return;

    msgEl.textContent = msg;
    state.undoPayload = typeof undoAction === "function" ? undoAction : null;
    undoBtn.style.display = state.undoPayload ? "inline-block" : "none";
    pill.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      pill.classList.remove("show");
      state.undoPayload = null;
    }, 4000);
  }

  function applyTheme(theme) {
    const valid = ["obsidian", "amoled", "parchment", "light"];
    const t = valid.includes(theme) ? theme : "obsidian";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(LS_THEME, t); } catch (e) {}
    document.querySelectorAll("[data-set-theme]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-set-theme") === t);
    });
  }

  function applyFont(font) {
    const valid = ["naskh", "mehr", "nafees"];
    const f = valid.includes(font) ? font : "naskh";
    document.documentElement.setAttribute("data-font", f);
    try { localStorage.setItem(LS_FONT, f); } catch (e) {}
    document.querySelectorAll("[data-set-font]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-set-font") === f);
    });
  }

  function applySpace(sp) {
    const valid = ["compact", "balanced", "airy"];
    const s = valid.includes(sp) ? sp : "balanced";
    document.documentElement.setAttribute("data-space", s);
    try { localStorage.setItem(LS_SPACE, s); } catch (e) {}
    document.querySelectorAll("[data-set-space]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-set-space") === s);
    });
  }

  function applyAlign(align) {
    const a = align === "justify" ? "justify" : "right";
    document.documentElement.setAttribute("data-align", a);
    try { localStorage.setItem(LS_ALIGN, a); } catch (e) {}
    document.querySelectorAll("[data-set-align]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-set-align") === a);
    });
  }

  function applyFontSize(px) {
    const size = Math.max(16, Math.min(30, Number(px) || 20));
    document.documentElement.style.setProperty("--font-size-ur", size + "px");
    try { localStorage.setItem(LS_SIZE, String(size)); } catch (e) {}
    const ro = document.getElementById("font-size-readout");
    if (ro) ro.textContent = size + "px";
    const aaRo = document.getElementById("aa-size-readout");
    if (aaRo) aaRo.textContent = size + "px";
  }

  function initPreferences() {
    try {
      applyTheme(localStorage.getItem(LS_THEME) || "obsidian");
      applyFont(localStorage.getItem(LS_FONT) || "naskh");
      applySpace(localStorage.getItem(LS_SPACE) || "balanced");
      applyAlign(localStorage.getItem(LS_ALIGN) || "right");
      applyFontSize(localStorage.getItem(LS_SIZE) || 20);
      const sfxSaved = localStorage.getItem(LS_SFX);
      state.sfxEnabled = sfxSaved !== "false";
      const sfxBadge = document.getElementById("sfx-state-badge");
      if (sfxBadge) sfxBadge.textContent = state.sfxEnabled ? "On" : "Off";

      const rawRead = JSON.parse(localStorage.getItem(LS_READ) || "[]");
      if (Array.isArray(rawRead)) {
        rawRead.forEach(function (id) {
          if (!state.readSet.has(id)) {
            state.readSet.add(id);
            state.readOrder.push(id);
          }
        });
      }
      const rawStar = JSON.parse(localStorage.getItem(LS_STAR) || "[]");
      if (Array.isArray(rawStar)) {
        rawStar.forEach(function (id) { state.starredSet.add(id); });
      }
      const rawPos = JSON.parse(localStorage.getItem(LS_POS) || "{}");
      if (rawPos && typeof rawPos === "object") {
        state.posMap = rawPos;
      }
      state.lastStoryId = localStorage.getItem(LS_LAST) || null;
    } catch (e) {}
  }

  function prepareStoryEntry(st) {
    const textParts = [st.title_ur, st.part_ur];
    (st.subsections || []).forEach(function (sub) {
      if (sub.title_ur) textParts.push(sub.title_ur);
    });
    (st.blocks || []).forEach(function (b) {
      if (b.text) textParts.push(b.text);
      if (b.arabic) textParts.push(b.arabic);
      if (b.kanzul_iman) textParts.push(b.kanzul_iman);
      if (b.translation_ur) textParts.push(b.translation_ur);
    });
    return Object.assign({}, st, {
      _searchBlob: normSearch(textParts.join(" "))
    });
  }

  function hydrateData() {
    const data = window.AJAIB_STORIES_DATA;
    if (!data || !Array.isArray(data.stories)) {
      const box = document.getElementById("stories-container");
      if (box) {
        box.innerHTML = '<div class="empty-state"><h3>Corpus Not Loaded</h3><p style="color:var(--text-muted); margin-top:6px;">Run build_stories_corpus.py to compile data/ajaib_stories_data.js.</p></div>';
      }
      return false;
    }

    state.stories = data.stories.map(prepareStoryEntry);
    state.prefaces = Array.isArray(data.prefaces) ? data.prefaces.map(prepareStoryEntry) : [];

    state.stories.forEach(function (st) { state.byId.set(st.id, st); });
    state.prefaces.forEach(function (pf) { state.byId.set(pf.id, pf); });
    return true;
  }

  function getSortedStories(list) {
    const copy = list.slice();
    if (state.sortMode === "shortest") {
      copy.sort(function (a, b) { return (a.length_rank - b.length_rank) || (a.book_order - b.book_order); });
    } else if (state.sortMode === "longest") {
      copy.sort(function (a, b) { return (b.length_rank - a.length_rank) || (a.book_order - b.book_order); });
    } else {
      copy.sort(function (a, b) { return a.book_order - b.book_order; });
    }
    return copy;
  }

  function updateCountersAndBanner() {
    const total = state.stories.length;
    const readCount = state.readSet.size;
    const unreadCount = Math.max(0, total - readCount);
    const starCount = state.starredSet.size;
    const pct = total ? Math.round((readCount / total) * 100) : 0;

    const elUnread = document.getElementById("cnt-unread");
    const elRead = document.getElementById("cnt-read");
    const elStar = document.getElementById("cnt-starred");
    const elAll = document.getElementById("cnt-all");
    if (elUnread) elUnread.textContent = String(unreadCount);
    if (elRead) elRead.textContent = String(readCount);
    if (elStar) elStar.textContent = String(starCount);
    if (elAll) elAll.textContent = String(total);

    const starDot = document.getElementById("star-count-dot");
    if (starDot) {
      starDot.textContent = String(starCount);
      starDot.style.display = starCount > 0 ? "inline-flex" : "none";
    }

    const subStatus = document.getElementById("header-sub-status");
    if (subStatus) subStatus.textContent = readCount + " / " + total + " Read • Shortest → Longest";

    const fillEl = document.getElementById("progress-bar-fill");
    const pctEl = document.getElementById("progress-pct-label");
    if (fillEl) fillEl.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "% Complete";

    // Update Resume / Next Shortest Banner
    const kickerEl = document.getElementById("resume-kicker");
    const titleEl = document.getElementById("resume-title-ur");
    const metaEl = document.getElementById("resume-meta");
    const banner = document.getElementById("resume-banner");
    if (!banner || !kickerEl || !titleEl || !metaEl) return;

    let target = null;
    let isResume = false;
    if (state.lastStoryId && state.byId.has(state.lastStoryId) && !state.readSet.has(state.lastStoryId)) {
      target = state.byId.get(state.lastStoryId);
      isResume = true;
    } else {
      target = state.stories.find(function (s) { return !state.readSet.has(s.id); }) || state.stories[0] || null;
    }

    if (!target) {
      banner.style.display = "none";
      return;
    }
    banner.style.display = "flex";
    banner.setAttribute("data-target-id", target.id);
    kickerEl.textContent = isResume ? "CONTINUE READING" : (unreadCount > 0 ? "NEXT SHORTEST UNREAD" : "ALL COMPLETED • RE-READ");
    titleEl.textContent = target.title_ur;
    metaEl.textContent = "#" + target.length_rank + " shortest • ~" + target.est_read_min + " min (" + target.word_count + " words) • " + target.part_ur;
  }

  function applyFilters() {
    const qNorm = normSearch(state.searchQuery.trim());
    const matches = state.stories.filter(function (st) {
      const isRead = state.readSet.has(st.id);
      if (state.statusTab === "unread" && isRead) return false;
      if (state.statusTab === "read" && !isRead) return false;
      if (state.statusTab === "starred" && !state.starredSet.has(st.id)) return false;
      if (state.partFilter !== "all" && st.part !== state.partFilter) return false;
      if (state.tierFilter !== "all" && st.length_tier !== state.tierFilter) return false;
      if (qNorm && st._searchBlob.indexOf(qNorm) === -1) return false;
      return true;
    });

    state.filtered = getSortedStories(matches);
    state.renderedCount = 0;

    const showingEl = document.getElementById("telemetry-showing");
    if (showingEl) showingEl.textContent = "Showing " + state.filtered.length + " stories";

    const box = document.getElementById("stories-container");
    if (box) box.innerHTML = "";

    updateCountersAndBanner();

    if (state.filtered.length === 0) {
      if (box) {
        const msg = state.statusTab === "unread" && state.readSet.size === state.stories.length && state.stories.length > 0
          ? "MashaAllah! All " + state.stories.length + " stories completed."
          : "No stories match the current filters.";
        box.innerHTML = '<div class="empty-state"><h3>' + escapeHtml(msg) + '</h3><p style="color:var(--text-muted); margin-top:6px;">Switch tabs or clear filters to explore more stories.</p></div>';
      }
      const lm = document.getElementById("load-more-wrap");
      if (lm) lm.style.display = "none";
      return;
    }

    renderNextBatch();
  }

  function buildSubChipsHtml(st, expanded) {
    if (!st.subsections || !st.subsections.length) return "";
    const list = expanded ? st.subsections : st.subsections.slice(0, 3);
    const extra = expanded ? 0 : Math.max(0, st.subsections.length - 3);
    return (
      list.map(function (sub) {
        return '<button type="button" class="sub-chip" data-open-sub-parent="' + escapeHtml(st.id) + '" data-open-sub-id="' + escapeHtml(sub.id) + '">↳ ' + escapeHtml(sub.title_ur) + '</button>';
      }).join("") +
      (extra > 0 ? '<button type="button" class="sub-chip sub-chip-more" data-expand-subs="' + escapeHtml(st.id) + '">+' + extra + ' more</button>' : '')
    );
  }

  function buildStoryCardHtml(st) {
    const isRead = state.readSet.has(st.id);
    const isStar = state.starredSet.has(st.id);
    const partClass = st.part === "gharaib" ? "part-gharaib" : "part-ajaib";
    const ayahBadge = st.quran_ayah_count > 0 ? " • 📖 " + st.quran_ayah_count + " Ayah" : "";
    const savedPos = state.posMap && state.posMap[st.id];
    const progressPill = (!isRead && savedPos && savedPos.pct >= 4 && savedPos.pct < 98)
      ? '<span class="progress-mini-pill">▶ ' + savedPos.pct + '%</span>'
      : '';
    const subChipsInner = buildSubChipsHtml(st, false);
    const subChipsHtml = subChipsInner ? '<div class="sub-chips-row">' + subChipsInner + '</div>' : '';

    return (
      '<article class="story-card ' + partClass + '" data-story-id="' + escapeHtml(st.id) + '">' +
        '<div class="card-meta-row">' +
          '<div class="meta-badges">' +
            '<span class="rank-pill">#' + st.length_rank + '</span>' +
            '<span class="part-tag">' + escapeHtml(st.part_ur) + '</span>' +
            progressPill +
            '<span>~' + st.est_read_min + ' min · ' + st.word_count + 'w · ص ' + st.start_safha + ayahBadge + '</span>' +
          '</div>' +
          '<div class="card-icon-rail">' +
            '<button type="button" class="mini-btn btn-card-star ' + (isStar ? 'starred' : '') + '" data-id="' + escapeHtml(st.id) + '" title="Bookmark">' + (isStar ? '★' : '☆') + '</button>' +
            '<button type="button" class="mini-btn btn-card-copy" data-id="' + escapeHtml(st.id) + '" title="Copy Urdu Text">📋</button>' +
            '<button type="button" class="mini-btn btn-card-wa" data-id="' + escapeHtml(st.id) + '" title="Share via WhatsApp">💬</button>' +
          '</div>' +
        '</div>' +
        '<div class="card-read-zone" data-open-id="' + escapeHtml(st.id) + '">' +
          '<h2 class="card-title-ur">' + escapeHtml(st.title_ur) + '</h2>' +
          (st.preview_ur ? '<p class="card-preview-ur">' + escapeHtml(st.preview_ur) + '</p>' : '') +
        '</div>' +
        subChipsHtml +
        '<div class="card-footer-bar">' +
          '<button type="button" class="btn-open-story" data-open-id="' + escapeHtml(st.id) + '">Read Full Story →</button>' +
          '<button type="button" class="btn-mark-read ' + (isRead ? 'is-read' : '') + '" data-toggle-read="' + escapeHtml(st.id) + '">' +
            (isRead ? '↩ Mark Unread' : '✓ Mark Read') +
          '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderNextBatch() {
    const box = document.getElementById("stories-container");
    const lm = document.getElementById("load-more-wrap");
    if (!box) return;

    const slice = state.filtered.slice(state.renderedCount, state.renderedCount + BATCH_SIZE);
    if (slice.length > 0) {
      box.insertAdjacentHTML("beforeend", slice.map(buildStoryCardHtml).join(""));
      state.renderedCount += slice.length;
    }
    if (lm) {
      lm.style.display = state.renderedCount < state.filtered.length ? "block" : "none";
    }
  }

  function toggleReadState(id, cardEl) {
    if (!state.byId.has(id)) return;
    const wasRead = state.readSet.has(id);

    if (wasRead) {
      state.readSet.delete(id);
      state.readOrder = state.readOrder.filter(function (x) { return x !== id; });
      persistRead();
      playSfx(520, 0.045);
      showToast("Moved back to Unread", function () { toggleReadState(id); });
    } else {
      state.readSet.add(id);
      if (state.readOrder.indexOf(id) === -1) state.readOrder.push(id);
      persistRead();
      playSfx(840, 0.06);
      showToast("Marked Read (" + state.readSet.size + "/" + state.stories.length + ")", function () { toggleReadState(id); });
    }

    const shouldCollapse = (state.statusTab === "unread" && !wasRead) || (state.statusTab === "read" && wasRead);
    if (shouldCollapse && cardEl) {
      cardEl.classList.add("dismissing");
      setTimeout(function () { applyFilters(); }, 230);
    } else {
      applyFilters();
    }
  }

  function toggleStar(id) {
    if (!state.byId.has(id)) return;
    if (state.starredSet.has(id)) {
      state.starredSet.delete(id);
      playSfx(480, 0.04);
    } else {
      state.starredSet.add(id);
      playSfx(760, 0.05);
    }
    persistStarred();
    applyFilters();
    if (state.activeFocusId === id) {
      const btn = document.getElementById("btn-focus-star");
      if (btn) btn.textContent = state.starredSet.has(id) ? "★" : "☆";
    }
  }

  function formatStoryPlain(st) {
    const lines = [
      "📖 *" + st.title_ur + "*",
      "(" + st.part_ur + " • صفحہ " + st.start_safha + ")",
      ""
    ];
    (st.blocks || []).forEach(function (b) {
      if (b.type === "sub_heading") {
        lines.push("*" + b.text + "*");
      } else if (b.type === "prose") {
        lines.push(b.text);
      } else if (b.type === "quran") {
        lines.push(b.arabic + (b.surah_label_ur ? " (" + b.surah_label_ur + ")" : ""));
        if (b.kanzul_iman) lines.push("ترجمہ کنز الایمان: " + b.kanzul_iman);
      } else if (b.type === "arabic_quote") {
        lines.push(b.arabic);
        if (b.translation_ur) lines.push("ترجمہ: " + b.translation_ur);
        if (b.source_ref) lines.push(b.source_ref);
      } else if (b.type === "reference") {
        lines.push(b.text);
      }
      lines.push("");
    });
    return lines.join("\n").trim();
  }

  function copyStory(id) {
    const st = state.byId.get(id);
    if (!st) return;
    const text = formatStoryPlain(st);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        playSfx(740, 0.045);
        showToast("Story copied to clipboard");
      }).catch(function () { showToast("Clipboard blocked"); });
    }
  }

  function shareStoryWhatsApp(id) {
    const st = state.byId.get(id);
    if (!st) return;
    playSfx(700, 0.045);
    const text = formatStoryPlain(st);
    const url = "https://wa.me/?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
  }

  function syncDockActive(action) {
    document.querySelectorAll(".dock-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-dock-action") === action);
    });
  }

  function closeReaderPopovers() {
    document.getElementById("reader-aa-popover")?.classList.remove("open");
    document.getElementById("reader-toc-popover")?.classList.remove("open");
  }

  function updateWakeLockBtn() {
    const btn = document.getElementById("btn-aa-wakelock");
    if (!btn) return;
    if (!("wakeLock" in navigator)) {
      btn.textContent = "☀️ Awake: N/A";
      btn.classList.remove("active");
      return;
    }
    btn.textContent = state.wakeLockWanted ? "☀️ Awake: On" : "☀️ Awake: Off";
    btn.classList.toggle("active", Boolean(state.wakeLockWanted && state.wakeLockSentinel));
  }

  function acquireWakeLock() {
    if (!("wakeLock" in navigator) || !state.wakeLockWanted) {
      updateWakeLockBtn();
      return;
    }
    navigator.wakeLock.request("screen").then(function (sentinel) {
      state.wakeLockSentinel = sentinel;
      sentinel.addEventListener("release", function () {
        if (state.wakeLockSentinel === sentinel) state.wakeLockSentinel = null;
        updateWakeLockBtn();
      });
      updateWakeLockBtn();
    }).catch(function () {
      state.wakeLockSentinel = null;
      updateWakeLockBtn();
    });
  }

  function releaseWakeLock() {
    if (state.wakeLockSentinel) {
      try { state.wakeLockSentinel.release(); } catch (e) {}
      state.wakeLockSentinel = null;
    }
    updateWakeLockBtn();
  }

  function updateCardProgressPill(storyId) {
    const card = document.querySelector('.story-card[data-story-id="' + storyId + '"]');
    if (!card) return;
    const badges = card.querySelector(".meta-badges");
    if (!badges) return;
    const existing = badges.querySelector(".progress-mini-pill");
    const savedPos = state.posMap && state.posMap[storyId];
    const show = !state.readSet.has(storyId) && savedPos && savedPos.pct >= 4 && savedPos.pct < 98;
    if (show) {
      if (existing) {
        existing.textContent = "▶ " + savedPos.pct + "%";
      } else {
        const pill = document.createElement("span");
        pill.className = "progress-mini-pill";
        pill.textContent = "▶ " + savedPos.pct + "%";
        const tag = badges.querySelector(".part-tag");
        if (tag && tag.nextSibling) badges.insertBefore(pill, tag.nextSibling);
        else badges.appendChild(pill);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  function flushStoryScrollPos() {
    if (!state.activeFocusId) return;
    const st = state.byId.get(state.activeFocusId);
    const body = document.getElementById("focus-scroll-body");
    if (!st || !body || st.kind === "preface") return;
    const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
    const pct = maxScroll <= 20 ? 100 : Math.max(0, Math.min(100, Math.round((body.scrollTop / maxScroll) * 100)));
    if (pct > 2) {
      state.posMap[st.id] = { pct: pct, scrollTop: Math.round(body.scrollTop) };
      try { localStorage.setItem(LS_POS, JSON.stringify(state.posMap)); } catch (e) {}
      updateCardProgressPill(st.id);
    }
  }

  function updateReaderProgressHud(st, body) {
    if (!st || !body) return;
    const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
    const pct = maxScroll <= 20 ? 100 : Math.max(0, Math.min(100, Math.round((body.scrollTop / maxScroll) * 100)));
    const fill = document.getElementById("reader-progress-fill");
    if (fill) fill.style.width = pct + "%";

    const subEl = document.getElementById("focus-sub-meta");
    if (subEl) {
      const totalMin = Math.max(1, st.est_read_min || 1);
      const remMin = Math.max(1, Math.ceil(totalMin * (1 - pct / 100)));
      const timeLabel = pct >= 96 ? "Done" : ("~" + remMin + "m left");
      subEl.textContent = timeLabel + " • " + pct + "% • " + st.word_count + "w • ص " + st.start_safha;
    }
  }

  function getTopOpenSheet() {
    const order = ["tafsir-sheet", "focus-sheet", "fihrist-sheet", "prefaces-sheet", "settings-sheet"];
    return order.find(function (sid) {
      const el = document.getElementById(sid);
      return el && el.classList.contains("open");
    }) || null;
  }

  function closeAllSheets(exceptId, fromPopstate) {
    closeReaderPopovers();
    ALL_SHEETS.forEach(function (sid) {
      if (sid !== exceptId) {
        const el = document.getElementById(sid);
        if (el) el.classList.remove("open");
      }
    });
    if (!exceptId || exceptId !== "focus-sheet") {
      flushStoryScrollPos();
      releaseWakeLock();
      document.getElementById("focus-sheet")?.classList.remove("chrome-hidden");
    }
    const anyOpen = ALL_SHEETS.some(function (sid) {
      const el = document.getElementById(sid);
      return el && el.classList.contains("open");
    });
    const bd = document.getElementById("sheet-backdrop");
    if (bd) bd.classList.toggle("open", anyOpen);
    if (!anyOpen) {
      syncDockActive(document.getElementById("search-bar-box")?.classList.contains("open") ? "search" : "stories");
      if (!fromPopstate && window.history.state && window.history.state.ajaibSheet) {
        state.suppressPop = true;
        try { window.history.back(); } catch (e) {}
        setTimeout(function () { state.suppressPop = false; }, 60);
      }
    }
  }

  function openSheet(sheetId) {
    const el = document.getElementById(sheetId);
    const bd = document.getElementById("sheet-backdrop");
    if (!el) return;
    const alreadyOpen = el.classList.contains("open");
    if (sheetId !== "tafsir-sheet") {
      closeAllSheets(sheetId, true);
    }
    el.classList.add("open");
    if (bd) bd.classList.add("open");

    if (sheetId === "fihrist-sheet") syncDockActive("fihrist");
    else if (sheetId === "prefaces-sheet") syncDockActive("prefaces");
    else if (sheetId === "settings-sheet") syncDockActive("settings");

    if (!alreadyOpen) {
      try {
        window.history.pushState({ ajaibSheet: sheetId }, "");
      } catch (e) {}
    }
  }

  function closeSheet(sheetId, fromPopstate) {
    if (sheetId === "tafsir-sheet") {
      document.getElementById("focus-sheet")?.classList.remove("chrome-hidden");
    }
    if (sheetId === "focus-sheet") {
      closeReaderPopovers();
      flushStoryScrollPos();
      releaseWakeLock();
      document.getElementById("focus-sheet")?.classList.remove("chrome-hidden");
    }
    const el = document.getElementById(sheetId);
    if (el) el.classList.remove("open");
    const anyOpen = ALL_SHEETS.some(function (sid) {
      const node = document.getElementById(sid);
      return node && node.classList.contains("open");
    });
    const bd = document.getElementById("sheet-backdrop");
    if (bd) bd.classList.toggle("open", anyOpen);
    if (!anyOpen) {
      syncDockActive(document.getElementById("search-bar-box")?.classList.contains("open") ? "search" : "stories");
    }
    if (!fromPopstate && window.history.state && window.history.state.ajaibSheet === sheetId) {
      state.suppressPop = true;
      try { window.history.back(); } catch (e) {}
      setTimeout(function () { state.suppressPop = false; }, 60);
    }
  }

  function renderStoryBlocksHtml(st) {
    const rankLabel = st.kind === "preface" ? "Preface" : "#" + st.length_rank + " Shortest";
    const parts = [
      '<h1 class="reader-story-title">' + escapeHtml(st.title_ur) + '</h1>',
      '<div class="reader-story-meta">' +
        escapeHtml(st.part_ur) + ' • ' + rankLabel + ' • ' +
        st.word_count + ' Words (~' + st.est_read_min + ' min) • Safha ' + st.start_safha +
      '</div>',
      '<div class="story-blocks-flow">'
    ];

    (st.blocks || []).forEach(function (b) {
      if (b.type === "sub_heading") {
        const idAttr = b.sub_id ? ' id="sub_' + escapeHtml(b.sub_id) + '"' : '';
        parts.push('<h3 class="story-subheading"' + idAttr + '>' + escapeHtml(b.text) + '</h3>');
      } else if (b.type === "prose") {
        parts.push('<p class="story-prose">' + escapeHtml(b.text) + '</p>');
      } else if (b.type === "quran") {
        const refsJson = escapeHtml(JSON.stringify(b.refs || []));
        const label = b.surah_label_ur || "Quran Reference";
        parts.push(
          '<div class="quran-card">' +
            '<div class="quran-arabic-line">' + escapeHtml(b.arabic) + '</div>' +
            (b.kanzul_iman
              ? '<div class="quran-kanzul-line"><span class="quran-kanzul-label">ترجمہ کنز الایمان:</span>' + escapeHtml(b.kanzul_iman) + '</div>'
              : '') +
            '<div class="quran-card-actions">' +
              '<span style="font-size:12px; color:var(--text-muted); font-family:var(--font-naskh);">(' + escapeHtml(label) + (b.is_partial ? ' • اقتباس' : '') + ')</span>' +
              ((b.refs && b.refs.length)
                ? '<button type="button" class="ayah-drawer-btn" data-open-tafsir="' + refsJson + '">📖 Kanzul Irfan & Sirat-ul-Jinan</button>'
                : '') +
            '</div>' +
          '</div>'
        );
      } else if (b.type === "arabic_quote") {
        parts.push(
          '<div class="quote-card">' +
            '<div class="quote-ar">' + escapeHtml(b.arabic) + '</div>' +
            (b.translation_ur ? '<div class="quote-tr"><strong>ترجمہ:</strong> ' + escapeHtml(b.translation_ur) + '</div>' : '') +
            (b.source_ref ? '<div class="story-ref-line" style="margin-top:6px;">' + escapeHtml(b.source_ref) + '</div>' : '') +
          '</div>'
        );
      } else if (b.type === "reference") {
        parts.push('<div class="story-ref-line">' + escapeHtml(b.text) + '</div>');
      }
    });

    parts.push("</div>");
    parts.push(
      '<div class="story-colophon">' +
        '<div class="colophon-ornament">✦ ✦ ✦</div>' +
        '<div class="colophon-actions">' +
          '<button type="button" class="focus-nav-btn" data-focus-action="copy">📋 Copy Story</button>' +
          '<button type="button" class="focus-nav-btn" data-focus-action="wa">💬 Share WhatsApp</button>' +
        '</div>' +
      '</div>'
    );
    return parts.join("");
  }

  function openFocusReader(id, subId) {
    const st = state.byId.get(id);
    if (!st) return;

    flushStoryScrollPos();
    closeReaderPopovers();

    const focusSheet = document.getElementById("focus-sheet");
    if (focusSheet) focusSheet.classList.remove("chrome-hidden");

    const isPreface = st.kind === "preface";
    state.activeFocusId = id;
    if (!isPreface) {
      state.lastStoryId = id;
      try { localStorage.setItem(LS_LAST, id); } catch (e) {}
      updateCountersAndBanner();
    }

    const lbl = document.getElementById("focus-header-label");
    const body = document.getElementById("focus-scroll-body");
    const starBtn = document.getElementById("btn-focus-star");
    const tocBtn = document.getElementById("btn-focus-toc");
    const tocList = document.getElementById("reader-toc-list");
    const doneBtn = document.getElementById("btn-focus-done");
    const prevBtn = document.getElementById("btn-focus-prev");
    const nextBtn = document.getElementById("btn-focus-next");

    if (lbl) {
      lbl.textContent = isPreface
        ? ("PREFACE • " + st.part.toUpperCase())
        : ("#" + st.length_rank + " SHORTEST • " + st.part.toUpperCase());
    }
    if (tocBtn && tocList) {
      const subs = st.subsections || [];
      if (subs.length > 0) {
        tocBtn.style.display = "";
        tocList.innerHTML = subs.map(function (sub) {
          return '<button type="button" class="reader-toc-item" data-jump-sub="' + escapeHtml(sub.id) + '">↳ ' + escapeHtml(sub.title_ur) + '</button>';
        }).join("");
      } else {
        tocBtn.style.display = "none";
        tocList.innerHTML = "";
      }
    }
    if (body) {
      body.innerHTML = renderStoryBlocksHtml(st);
      body.scrollTop = 0;
      state.lastScrollTop = 0;
    }
    if (starBtn) {
      starBtn.style.display = isPreface ? "none" : "";
      starBtn.textContent = state.starredSet.has(id) ? "★" : "☆";
    }
    if (doneBtn) {
      if (isPreface) {
        doneBtn.style.display = "none";
      } else {
        doneBtn.style.display = "";
        const isRead = state.readSet.has(id);
        doneBtn.textContent = isRead ? "↩ Mark Unread" : "✓ Mark Read & Next";
      }
    }

    if (isPreface) {
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
    } else {
      const navList = state.filtered.length ? state.filtered : state.stories;
      const idx = navList.findIndex(function (x) { return x.id === id; });
      if (prevBtn) prevBtn.disabled = idx <= 0;
      if (nextBtn) nextBtn.disabled = idx === -1 || idx >= navList.length - 1;
    }

    playSfx(620, 0.04);
    openSheet("focus-sheet");
    if (state.wakeLockWanted) acquireWakeLock();
    if (body) updateReaderProgressHud(st, body);

    if (subId) {
      state.ignoreAutoHideUntil = Date.now() + 500;
      setTimeout(function () {
        const targetEl = document.getElementById("sub_" + subId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          targetEl.classList.remove("flash-highlight");
          void targetEl.offsetWidth;
          targetEl.classList.add("flash-highlight");
        }
      }, 90);
    } else if (!isPreface && body && state.posMap && state.posMap[id] && state.posMap[id].scrollTop > 40 && state.posMap[id].pct < 98) {
      const targetTop = state.posMap[id].scrollTop;
      state.ignoreAutoHideUntil = Date.now() + 400;
      requestAnimationFrame(function () {
        body.scrollTop = targetTop;
        state.lastScrollTop = targetTop;
        updateReaderProgressHud(st, body);
      });
    }
  }

  function stepFocus(delta) {
    const navList = state.filtered.length ? state.filtered : state.stories;
    const idx = navList.findIndex(function (x) { return x.id === state.activeFocusId; });
    if (idx === -1) return;
    const nextItem = navList[idx + delta];
    if (nextItem) openFocusReader(nextItem.id);
  }

  function ensureTafsirBundle() {
    if (window.AJAIB_QURAN_EXTRAS) return Promise.resolve(window.AJAIB_QURAN_EXTRAS);
    if (state.tafsirLoadingPromise) return state.tafsirLoadingPromise;

    state.tafsirLoadingPromise = new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = "data/ajaib_tafsir_bundle.js";
      script.async = true;
      script.onload = function () { resolve(window.AJAIB_QURAN_EXTRAS || {}); };
      script.onerror = function () { reject(new Error("Could not load data/ajaib_tafsir_bundle.js")); };
      document.head.appendChild(script);
    });
    return state.tafsirLoadingPromise;
  }

  function openTafsirDrawer(refs) {
    const body = document.getElementById("tafsir-sheet-body");
    const sub = document.getElementById("tafsir-sheet-sub");
    if (!body) return;
    body.innerHTML = '<div style="text-align:center; padding:30px; color:var(--text-muted);">Loading Sirat-ul-Jinan & Kanzul Irfan...</div>';
    openSheet("tafsir-sheet");

    ensureTafsirBundle().then(function (extras) {
      const htmlParts = [];
      const labels = [];
      (refs || []).forEach(function (pair) {
        const key = pair[0] + ":" + pair[1];
        const entry = extras[key];
        if (!entry) return;
        labels.push(entry.surah_roman + " (" + key + ")");
        htmlParts.push(
          '<div class="tafsir-section-box">' +
            '<div class="tafsir-heading">' + escapeHtml(entry.surah_ar + " • " + entry.surah_roman + " (" + key + ")") + '</div>' +
            '<div class="ar-quran" style="margin-bottom:10px;">' + escapeHtml(entry.arabic) + ' ﴿' + entry.ayah + '﴾</div>' +
            '<div class="tafsir-body-ur" style="margin-bottom:8px;"><strong style="color:var(--emerald);">کنز الایمان: </strong>' + escapeHtml(entry.kanzul_iman) + '</div>' +
            '<div class="tafsir-body-ur" style="margin-bottom:8px;"><strong style="color:var(--cyan);">کنز العرفان: </strong>' + escapeHtml(entry.kanzul_irfan) + '</div>' +
            (entry.english ? '<div style="font-size:13.5px; color:var(--text-dim); margin-bottom:10px; line-height:1.55;"><strong>English:</strong> ' + escapeHtml(entry.english) + '</div>' : '') +
            (entry.tafsir
              ? '<div style="border-top:1px solid var(--border-hairline); padding-top:10px; margin-top:8px;">' +
                  '<div class="tafsir-heading" style="color:var(--emerald);">تفسیر صراط الجنان</div>' +
                  '<div class="tafsir-body-ur" style="font-size:16px;">' + escapeHtml(entry.tafsir) + '</div>' +
                '</div>'
              : '') +
          '</div>'
        );
      });
      if (sub) sub.textContent = labels.join(" • ") || "Quran Study";
      body.innerHTML = htmlParts.length ? htmlParts.join("") : '<div class="empty-state">Reference details not available in bundle.</div>';
      body.scrollTop = 0;
    }).catch(function () {
      body.innerHTML = '<div class="empty-state">Unable to load Sirat-ul-Jinan bundle.</div>';
    });
  }

  function renderFihristDrawer(filterText) {
    const body = document.getElementById("fihrist-list-body");
    if (!body) return;
    const q = normSearch(filterText || "");
    const htmlParts = [];

    getSortedStories(state.stories).forEach(function (st) {
      const mainMatch = !q || normSearch(st.title_ur).indexOf(q) !== -1 || String(st.start_safha) === q.trim();
      const subs = st.subsections || [];
      const matchingSubs = !q
        ? subs
        : subs.filter(function (sub) {
            return normSearch(sub.title_ur).indexOf(q) !== -1 || String(sub.safha) === q.trim();
          });

      if (!mainMatch && matchingSubs.length === 0) return;

      const done = state.readSet.has(st.id) ? "✓ " : "";
      htmlParts.push(
        '<button type="button" class="fihrist-item" data-fihrist-id="' + escapeHtml(st.id) + '">' +
          '<span class="fihrist-meta">#' + st.length_rank + ' · ~' + st.est_read_min + 'm · ' + st.word_count + 'w</span>' +
          '<span class="fihrist-title-ur">' + done + escapeHtml(st.title_ur) + '</span>' +
        '</button>'
      );

      const subsToShow = mainMatch ? subs : matchingSubs;
      subsToShow.forEach(function (sub) {
        htmlParts.push(
          '<button type="button" class="fihrist-sub-item" data-fihrist-id="' + escapeHtml(st.id) + '" data-sub-id="' + escapeHtml(sub.id) + '">' +
            '<span class="fihrist-meta">ص ' + sub.safha + '</span>' +
            '<span class="fihrist-sub-title">↳ ' + escapeHtml(sub.title_ur) + '</span>' +
          '</button>'
        );
      });
    });

    body.innerHTML = htmlParts.length ? htmlParts.join("") : '<div class="empty-state">No matching articles or sub-headings.</div>';
  }

  function renderPrefacesDrawer() {
    const body = document.getElementById("prefaces-list-body");
    if (!body) return;
    body.innerHTML = state.prefaces.map(function (pf) {
      return (
        '<button type="button" class="fihrist-item" data-preface-id="' + escapeHtml(pf.id) + '">' +
          '<span class="fihrist-meta">ص ' + pf.start_safha + ' · ~' + pf.est_read_min + 'm · ' + pf.word_count + 'w</span>' +
          '<span class="fihrist-title-ur">' + escapeHtml(pf.part_ur + " — " + pf.title_ur) + '</span>' +
        '</button>'
      );
    }).join("");
  }

  function cycleTierFilter() {
    const order = ["all", "quick", "short", "medium", "deep"];
    const labels = {
      all: "Length: All",
      quick: "Quick ≤420w",
      short: "Short ≤750w",
      medium: "Medium ≤1250w",
      deep: "Deep 1250w+"
    };
    const next = order[(order.indexOf(state.tierFilter) + 1) % order.length];
    state.tierFilter = next;
    const btn = document.getElementById("btn-tier-cycle");
    if (btn) {
      btn.textContent = labels[next];
      btn.classList.toggle("active", next !== "all");
    }
    document.querySelectorAll("[data-set-tier]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-set-tier") === next);
    });
    applyFilters();
  }

  function cycleSortMode() {
    const order = ["shortest", "longest", "book"];
    const labels = {
      shortest: "Sort: Shortest → Longest",
      longest: "Sort: Longest → Shortest",
      book: "Sort: Book Order"
    };
    const next = order[(order.indexOf(state.sortMode) + 1) % order.length];
    state.sortMode = next;
    const btn = document.getElementById("btn-sort-cycle");
    if (btn) btn.textContent = labels[next];
    applyFilters();
  }

  function bindEvents() {
    // Search toggle & input
    document.getElementById("btn-toggle-search")?.addEventListener("click", function () {
      const box = document.getElementById("search-bar-box");
      const inp = document.getElementById("search-input");
      if (!box) return;
      const opening = !box.classList.contains("open");
      box.classList.toggle("open", opening);
      playSfx(640, 0.04);
      if (opening && inp) inp.focus();
    });

    let searchDeb = null;
    document.getElementById("search-input")?.addEventListener("input", function (e) {
      clearTimeout(searchDeb);
      const val = e.target.value;
      searchDeb = setTimeout(function () {
        state.searchQuery = val;
        applyFilters();
      }, 140);
    });

    document.getElementById("btn-search-clear")?.addEventListener("click", function () {
      const inp = document.getElementById("search-input");
      if (inp) inp.value = "";
      state.searchQuery = "";
      applyFilters();
    });

    // Resume Hero Banner
    document.getElementById("resume-banner")?.addEventListener("click", function () {
      const tid = this.getAttribute("data-target-id");
      if (tid) openFocusReader(tid);
    });

    // Status Tabs
    document.getElementById("status-tabs")?.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
      playSfx(640, 0.04);
      state.statusTab = btn.getAttribute("data-status");
      document.querySelectorAll("[data-status]").forEach(function (b) {
        b.classList.toggle("active-emerald", b === btn);
      });
      applyFilters();
    });

    // Quick Starred Header Button
    document.getElementById("btn-quick-starred")?.addEventListener("click", function () {
      playSfx(660, 0.04);
      state.statusTab = state.statusTab === "starred" ? "unread" : "starred";
      document.querySelectorAll("[data-status]").forEach(function (b) {
        b.classList.toggle("active-emerald", b.getAttribute("data-status") === state.statusTab);
      });
      applyFilters();
    });

    // Part Filter & Secondary Controls
    document.getElementById("secondary-filters")?.addEventListener("click", function (e) {
      const partBtn = e.target.closest("[data-part]");
      if (partBtn) {
        playSfx(640, 0.04);
        state.partFilter = partBtn.getAttribute("data-part");
        document.querySelectorAll("[data-part]").forEach(function (b) {
          b.classList.toggle("active", b === partBtn);
        });
        applyFilters();
        return;
      }
      if (e.target.closest("#btn-tier-cycle")) {
        playSfx(640, 0.04);
        cycleTierFilter();
        return;
      }
      if (e.target.closest("#btn-sort-cycle")) {
        playSfx(640, 0.04);
        cycleSortMode();
        return;
      }
      if (e.target.closest("#btn-open-prefaces")) {
        playSfx(640, 0.04);
        renderPrefacesDrawer();
        openSheet("prefaces-sheet");
      }
    });

    // Delegated Card Actions
    document.getElementById("stories-container")?.addEventListener("click", function (e) {
      const starBtn = e.target.closest(".btn-card-star");
      if (starBtn) { toggleStar(starBtn.getAttribute("data-id")); return; }

      const copyBtn = e.target.closest(".btn-card-copy");
      if (copyBtn) { copyStory(copyBtn.getAttribute("data-id")); return; }

      const waBtn = e.target.closest(".btn-card-wa");
      if (waBtn) { shareStoryWhatsApp(waBtn.getAttribute("data-id")); return; }

      const markBtn = e.target.closest("[data-toggle-read]");
      if (markBtn) {
        toggleReadState(markBtn.getAttribute("data-toggle-read"), markBtn.closest(".story-card"));
        return;
      }

      const expBtn = e.target.closest("[data-expand-subs]");
      if (expBtn) {
        const sid = expBtn.getAttribute("data-expand-subs");
        const st = state.byId.get(sid);
        const row = expBtn.closest(".sub-chips-row");
        if (st && row) {
          playSfx(640, 0.04);
          row.innerHTML = buildSubChipsHtml(st, true);
        }
        return;
      }

      const subChip = e.target.closest("[data-open-sub-id]");
      if (subChip) {
        openFocusReader(subChip.getAttribute("data-open-sub-parent"), subChip.getAttribute("data-open-sub-id"));
        return;
      }

      const openZone = e.target.closest("[data-open-id]");
      if (openZone) { openFocusReader(openZone.getAttribute("data-open-id")); }
    });

    document.getElementById("btn-load-more")?.addEventListener("click", function () {
      playSfx(620, 0.04);
      renderNextBatch();
    });

    // Focus Reader Controls, Auto-Hide Chrome, Inline Aa Studio & Story TOC
    document.getElementById("btn-focus-close")?.addEventListener("click", function () { closeSheet("focus-sheet"); });
    document.getElementById("btn-focus-prev")?.addEventListener("click", function () { stepFocus(-1); });
    document.getElementById("btn-focus-next")?.addEventListener("click", function () { stepFocus(1); });
    document.getElementById("btn-focus-star")?.addEventListener("click", function () {
      if (state.activeFocusId) toggleStar(state.activeFocusId);
    });
    document.getElementById("btn-focus-copy")?.addEventListener("click", function () {
      if (state.activeFocusId) copyStory(state.activeFocusId);
    });
    document.getElementById("btn-focus-whatsapp")?.addEventListener("click", function () {
      if (state.activeFocusId) shareStoryWhatsApp(state.activeFocusId);
    });

    document.getElementById("btn-focus-aa")?.addEventListener("click", function () {
      playSfx(650, 0.04);
      const pop = document.getElementById("reader-aa-popover");
      document.getElementById("reader-toc-popover")?.classList.remove("open");
      if (pop) pop.classList.toggle("open");
    });
    document.getElementById("btn-aa-close")?.addEventListener("click", closeReaderPopovers);

    document.getElementById("btn-focus-toc")?.addEventListener("click", function () {
      playSfx(650, 0.04);
      const pop = document.getElementById("reader-toc-popover");
      document.getElementById("reader-aa-popover")?.classList.remove("open");
      if (pop) pop.classList.toggle("open");
    });
    document.getElementById("btn-toc-close")?.addEventListener("click", closeReaderPopovers);

    document.getElementById("reader-toc-list")?.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-jump-sub]");
      if (!btn) return;
      const subId = btn.getAttribute("data-jump-sub");
      closeReaderPopovers();
      const targetEl = document.getElementById("sub_" + subId);
      if (targetEl) {
        state.ignoreAutoHideUntil = Date.now() + 500;
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        targetEl.classList.remove("flash-highlight");
        void targetEl.offsetWidth;
        targetEl.classList.add("flash-highlight");
      }
    });

    document.getElementById("reader-aa-popover")?.addEventListener("click", function (e) {
      const th = e.target.closest("[data-set-theme]");
      if (th) { playSfx(660, 0.04); applyTheme(th.getAttribute("data-set-theme")); return; }
      const ft = e.target.closest("[data-set-font]");
      if (ft) { playSfx(660, 0.04); applyFont(ft.getAttribute("data-set-font")); return; }
      const al = e.target.closest("[data-set-align]");
      if (al) { playSfx(660, 0.04); applyAlign(al.getAttribute("data-set-align")); return; }
      if (e.target.closest("#btn-aa-dec")) { playSfx(620, 0.04); applyFontSize((Number(localStorage.getItem(LS_SIZE)) || 20) - 1); return; }
      if (e.target.closest("#btn-aa-reset")) { playSfx(660, 0.04); applyFontSize(20); return; }
      if (e.target.closest("#btn-aa-inc")) { playSfx(700, 0.04); applyFontSize((Number(localStorage.getItem(LS_SIZE)) || 20) + 1); return; }
      if (e.target.closest("#btn-aa-wakelock")) {
        playSfx(680, 0.04);
        if (!("wakeLock" in navigator)) {
          showToast("Screen Wake-Lock not supported on this browser");
          updateWakeLockBtn();
          return;
        }
        state.wakeLockWanted = !state.wakeLockWanted;
        if (state.wakeLockWanted) acquireWakeLock();
        else releaseWakeLock();
      }
    });

    const focusBody = document.getElementById("focus-scroll-body");
    if (focusBody) {
      focusBody.addEventListener("scroll", function () {
        const st = state.activeFocusId ? state.byId.get(state.activeFocusId) : null;
        if (st) updateReaderProgressHud(st, focusBody);

        clearTimeout(state.posSaveTimer);
        state.posSaveTimer = setTimeout(flushStoryScrollPos, 240);

        const curTop = focusBody.scrollTop;
        const delta = curTop - state.lastScrollTop;
        const maxScroll = Math.max(0, focusBody.scrollHeight - focusBody.clientHeight);
        const focusSheet = document.getElementById("focus-sheet");

        if (window.innerWidth < 760 && focusSheet && st && Date.now() >= state.ignoreAutoHideUntil) {
          if (curTop <= 55 || maxScroll - curTop < 90 || delta < -14) {
            focusSheet.classList.remove("chrome-hidden");
          } else if (delta > 14 && curTop > 65) {
            closeReaderPopovers();
            focusSheet.classList.add("chrome-hidden");
          }
        }
        state.lastScrollTop = curTop;
      }, { passive: true });
    }

    document.getElementById("btn-focus-done")?.addEventListener("click", function () {
      const curId = state.activeFocusId;
      if (!curId) return;
      const navList = state.filtered.length ? state.filtered : state.stories;
      const idx = navList.findIndex(function (x) { return x.id === curId; });
      const nextItem = (idx !== -1 && idx + 1 < navList.length) ? navList[idx + 1] : null;
      toggleReadState(curId);
      if (nextItem) {
        openFocusReader(nextItem.id);
      } else {
        closeSheet("focus-sheet");
      }
    });

    // Tafsir Drawer, Colophon & Tap-to-Toggle Chrome inside Focus Reader
    document.getElementById("focus-scroll-body")?.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-open-tafsir]");
      if (btn) {
        try {
          const refs = JSON.parse(btn.getAttribute("data-open-tafsir") || "[]");
          playSfx(680, 0.045);
          openTafsirDrawer(refs);
        } catch (err) {}
        return;
      }
      const act = e.target.closest("[data-focus-action]");
      if (act && state.activeFocusId) {
        const mode = act.getAttribute("data-focus-action");
        if (mode === "copy") copyStory(state.activeFocusId);
        else if (mode === "wa") shareStoryWhatsApp(state.activeFocusId);
        return;
      }
      const aaOpen = document.getElementById("reader-aa-popover")?.classList.contains("open");
      const tocOpen = document.getElementById("reader-toc-popover")?.classList.contains("open");
      if (aaOpen || tocOpen) {
        closeReaderPopovers();
        return;
      }
      const sel = window.getSelection ? window.getSelection() : null;
      if (window.innerWidth < 760 && (!sel || sel.isCollapsed)) {
        document.getElementById("focus-sheet")?.classList.toggle("chrome-hidden");
      }
    });
    document.getElementById("btn-tafsir-close")?.addEventListener("click", function () { closeSheet("tafsir-sheet"); });

    // Mobile Bottom Thumb Dock
    document.getElementById("mobile-bottom-dock")?.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-dock-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-dock-action");
      playSfx(640, 0.04);
      if (action === "stories") {
        closeAllSheets();
        syncDockActive("stories");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "search") {
        closeAllSheets();
        const box = document.getElementById("search-bar-box");
        const inp = document.getElementById("search-input");
        if (box) box.classList.add("open");
        syncDockActive("search");
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (inp) inp.focus();
      } else if (action === "fihrist") {
        renderFihristDrawer("");
        openSheet("fihrist-sheet");
      } else if (action === "prefaces") {
        renderPrefacesDrawer();
        openSheet("prefaces-sheet");
      } else if (action === "settings") {
        openSheet("settings-sheet");
      }
    });

    // Fihrist Drawer
    document.getElementById("btn-open-fihrist")?.addEventListener("click", function () {
      playSfx(640, 0.04);
      renderFihristDrawer("");
      openSheet("fihrist-sheet");
    });
    document.getElementById("btn-fihrist-close")?.addEventListener("click", function () { closeSheet("fihrist-sheet"); });
    document.getElementById("fihrist-filter-input")?.addEventListener("input", function (e) {
      renderFihristDrawer(e.target.value);
    });
    document.getElementById("fihrist-list-body")?.addEventListener("click", function (e) {
      const item = e.target.closest("[data-fihrist-id]");
      if (!item) return;
      openFocusReader(item.getAttribute("data-fihrist-id"), item.getAttribute("data-sub-id") || null);
    });

    // Prefaces Drawer
    document.getElementById("btn-prefaces-close")?.addEventListener("click", function () { closeSheet("prefaces-sheet"); });
    document.getElementById("prefaces-list-body")?.addEventListener("click", function (e) {
      const item = e.target.closest("[data-preface-id]");
      if (!item) return;
      openFocusReader(item.getAttribute("data-preface-id"));
    });

    // Settings Drawer
    document.getElementById("btn-open-settings")?.addEventListener("click", function () {
      playSfx(640, 0.04);
      openSheet("settings-sheet");
    });
    document.getElementById("btn-settings-close")?.addEventListener("click", function () { closeSheet("settings-sheet"); });

    document.getElementById("theme-choices")?.addEventListener("click", function (e) {
      const b = e.target.closest("[data-set-theme]");
      if (b) { playSfx(660, 0.04); applyTheme(b.getAttribute("data-set-theme")); }
    });
    document.getElementById("font-choices")?.addEventListener("click", function (e) {
      const b = e.target.closest("[data-set-font]");
      if (b) { playSfx(660, 0.04); applyFont(b.getAttribute("data-set-font")); }
    });
    document.getElementById("align-choices")?.addEventListener("click", function (e) {
      const b = e.target.closest("[data-set-align]");
      if (b) { playSfx(660, 0.04); applyAlign(b.getAttribute("data-set-align")); }
    });
    document.getElementById("space-choices")?.addEventListener("click", function (e) {
      const b = e.target.closest("[data-set-space]");
      if (b) { playSfx(660, 0.04); applySpace(b.getAttribute("data-set-space")); }
    });
    document.getElementById("tier-choices")?.addEventListener("click", function (e) {
      const b = e.target.closest("[data-set-tier]");
      if (!b) return;
      playSfx(660, 0.04);
      state.tierFilter = b.getAttribute("data-set-tier");
      document.querySelectorAll("[data-set-tier]").forEach(function (x) { x.classList.toggle("active", x === b); });
      const cyc = document.getElementById("btn-tier-cycle");
      if (cyc) cyc.textContent = "Length: " + (state.tierFilter === "all" ? "All" : state.tierFilter);
      applyFilters();
    });

    document.getElementById("btn-font-dec")?.addEventListener("click", function () {
      playSfx(620, 0.04);
      applyFontSize((Number(localStorage.getItem(LS_SIZE)) || 20) - 1);
    });
    document.getElementById("btn-font-reset")?.addEventListener("click", function () {
      playSfx(660, 0.04);
      applyFontSize(20);
    });
    document.getElementById("btn-font-inc")?.addEventListener("click", function () {
      playSfx(700, 0.04);
      applyFontSize((Number(localStorage.getItem(LS_SIZE)) || 20) + 1);
    });

    document.getElementById("btn-toggle-sfx")?.addEventListener("click", function () {
      state.sfxEnabled = !state.sfxEnabled;
      try { localStorage.setItem(LS_SFX, state.sfxEnabled ? "true" : "false"); } catch (e) {}
      const badge = document.getElementById("sfx-state-badge");
      if (badge) badge.textContent = state.sfxEnabled ? "On" : "Off";
      if (state.sfxEnabled) playSfx(740, 0.05);
    });

    // Export / Import / Two-tap Reset
    document.getElementById("btn-export-progress")?.addEventListener("click", function () {
      const payload = {
        app: "ajaib-ul-quran",
        exportedAt: new Date().toISOString(),
        read: state.readOrder,
        starred: Array.from(state.starredSet),
        lastStoryId: state.lastStoryId
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ajaib_progress_" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("Exported " + state.readOrder.length + " read records");
    });

    document.getElementById("btn-import-progress")?.addEventListener("click", function () {
      document.getElementById("import-progress-file")?.click();
    });

    document.getElementById("import-progress-file")?.addEventListener("change", function (ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (re) {
        try {
          const parsed = JSON.parse(re.target.result);
          if (Array.isArray(parsed.read)) {
            parsed.read.forEach(function (id) {
              if (state.byId.has(id) && !state.readSet.has(id)) {
                state.readSet.add(id);
                state.readOrder.push(id);
              }
            });
            persistRead();
          }
          if (Array.isArray(parsed.starred)) {
            parsed.starred.forEach(function (id) {
              if (state.byId.has(id)) state.starredSet.add(id);
            });
            persistStarred();
          }
          applyFilters();
          showToast("Restored (" + state.readSet.size + " read)");
        } catch (err) {
          showToast("Invalid JSON backup");
        }
      };
      reader.readAsText(file);
      ev.target.value = "";
    });

    const rstBtn = document.getElementById("btn-reset-progress");
    if (rstBtn) {
      rstBtn.addEventListener("click", function () {
        if (!rstBtn.classList.contains("danger-confirm")) {
          rstBtn.classList.add("danger-confirm");
          rstBtn.textContent = "Confirm Reset?";
          clearTimeout(state.resetConfirmTimer);
          state.resetConfirmTimer = setTimeout(function () {
            rstBtn.classList.remove("danger-confirm");
            rstBtn.textContent = "Reset Read";
          }, 3500);
        } else {
          clearTimeout(state.resetConfirmTimer);
          rstBtn.classList.remove("danger-confirm");
          rstBtn.textContent = "Reset Read";
          state.readSet.clear();
          state.readOrder = [];
          state.posMap = {};
          persistRead();
          try { localStorage.removeItem(LS_POS); } catch (e) {}
          applyFilters();
          showToast("Read progress reset");
        }
      });
    }

    // Toast Undo
    document.getElementById("btn-toast-undo")?.addEventListener("click", function () {
      const fn = state.undoPayload;
      state.undoPayload = null;
      document.getElementById("toast-pill")?.classList.remove("show");
      if (typeof fn === "function") fn();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && state.wakeLockWanted && document.getElementById("focus-sheet")?.classList.contains("open")) {
        acquireWakeLock();
      }
    });

    window.addEventListener("popstate", function () {
      if (state.suppressPop) return;
      const top = getTopOpenSheet();
      if (top) closeSheet(top, true);
    });

    // Backdrop & Keyboard Shortcuts
    document.getElementById("sheet-backdrop")?.addEventListener("click", function () {
      const tafsirOpen = document.getElementById("tafsir-sheet")?.classList.contains("open");
      if (tafsirOpen) {
        closeSheet("tafsir-sheet");
      } else {
        closeAllSheets();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        const tafsirOpen = document.getElementById("tafsir-sheet")?.classList.contains("open");
        if (tafsirOpen) closeSheet("tafsir-sheet");
        else closeAllSheets();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const box = document.getElementById("search-bar-box");
        const inp = document.getElementById("search-input");
        if (box) box.classList.add("open");
        if (inp) inp.focus();
      }
    });
  }

  function initObserver() {
    const sentinel = document.getElementById("scroll-sentinel");
    if (!sentinel || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(function (entries) {
      if (entries[0] && entries[0].isIntersecting) {
        renderNextBatch();
      }
    }, { rootMargin: "300px" });
    obs.observe(sentinel);
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  // Defensive Component Bootloader Isolation (Directive 5)
  document.addEventListener("DOMContentLoaded", function () {
    try { initPreferences(); } catch (e) { console.error("Preferences init error:", e); }
    let ok = false;
    try { ok = hydrateData(); } catch (e) { console.error("Data hydrate error:", e); }
    try { bindEvents(); } catch (e) { console.error("Events bind error:", e); }
    try { if (ok) applyFilters(); } catch (e) { console.error("Filter render error:", e); }
    try { initObserver(); } catch (e) { console.error("Observer error:", e); }
    try { registerServiceWorker(); } catch (e) { console.error("SW error:", e); }
  });
})();
