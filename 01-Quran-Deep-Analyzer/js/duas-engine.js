/**
 * DuasEngine - Quranic Duas & Supplications Encyclopedia Engine
 * Part of Quran Deep Analyzer Suite
 * Supports Single Page Application (SPA) native tab mounting (#tab-duas) and standalone mode (duas.html)
 * Defensive Bootloader Isolation & AMOLED Cyber-Glass Architecture
 */
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    const instance = factory();
    module.exports = instance;
    if (root) root.DuasEngine = instance;
  } else {
    root.DuasEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  let initialized = false;
  let duasData = null;
  let audioPlayer = null;
  let currentlyPlayingSerial = null;

  // Filter & Search State
  let activeQuickFilter = "all"; // 'all', '40_rabbana', 'rabbi', 'prophet', 'believer', 'starred'
  let activeCategory = "all";
  let activeProphet = "all";
  let searchQuery = "";

  // Executive Dual-Mode & Typography Engine State (Finding F-09)
  let viewMode = "devotional"; // 'devotional' (default clean) or 'study' (full exegesis)
  let fontScale = 1.0; // 0.85 to 1.40
  let fontFamily = "nastaleeq"; // 'nastaleeq' or 'naskh'
  let defaultCardTrans = "iman"; // 'iman', 'irfan', 'both', 'english'
  const cardTransState = new Map(); // serial -> 'iman'|'irfan'|'both'|'english'

  // Load preferences from localStorage safely
  try {
    const savedMode = localStorage.getItem("quran_duas_view_mode");
    if (savedMode === "devotional" || savedMode === "study") {
      viewMode = savedMode;
    }
    const savedScale = parseFloat(localStorage.getItem("quran_duas_font_scale"));
    if (!isNaN(savedScale) && savedScale >= 0.8 && savedScale <= 1.5) {
      fontScale = Math.round(savedScale * 100) / 100;
    }
    const savedFont = localStorage.getItem("quran_duas_font_family");
    if (savedFont === "nastaleeq" || savedFont === "naskh") {
      fontFamily = savedFont;
    }
    const savedTrans = localStorage.getItem("quran_duas_default_trans");
    if (savedTrans) {
      defaultCardTrans = savedTrans;
    }
  } catch(e) {}

  // Virtualization / Chunk rendering state
  const CHUNK_SIZE = 15;
  let renderedCount = 0;
  let currentFilteredItems = [];
  let observer = null;

  // Audio Context SFX generator (Directive 7: strict zero music, procedural clicks allowed)
  let audioCtx = null;
  function playClickSfx() {
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      if (audioCtx) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      }
    } catch (e) {}
  }

  function initData() {
    if (window.QURAN_DUAS_DATA && window.QURAN_DUAS_DATA.duas) {
      duasData = window.QURAN_DUAS_DATA.duas;
    } else {
      duasData = [];
    }
  }

  function getBookmarks() {
    try {
      const saved = localStorage.getItem("quran_duas_starred");
      return saved ? JSON.parse(saved) : [];
    } catch(e) {
      return [];
    }
  }

  function isBookmarked(serial) {
    const list = getBookmarks();
    return list.includes(serial);
  }

  function toggleBookmark(serial) {
    playClickSfx();
    try {
      let list = getBookmarks();
      if (list.includes(serial)) {
        list = list.filter(x => x !== serial);
      } else {
        list.push(serial);
      }
      localStorage.setItem("quran_duas_starred", JSON.stringify(list));

      // Update UI button
      const btn = document.querySelector(`.star-btn[data-serial="${serial}"]`);
      if (btn) {
        const starred = list.includes(serial);
        btn.classList.toggle("starred", starred);
        btn.innerHTML = window.AtelierIcons ? window.AtelierIcons.icon(starred ? 'starFilled' : 'star', 14) : `<span>${starred ? '⭐' : '☆'}</span>`;
      }

      if (activeQuickFilter === "starred") {
        renderList();
      }
    } catch(e) {}
  }

  function normalizeText(txt) {
    if (!txt) return "";
    return txt
      .toLowerCase()
      .replace(/[ً-ٰٟۖ-ۭ]/g, "") // Diacritics
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ہ")
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک")
      .trim();
  }

  const DUA_SYNONYM_MAP = {
    shifa: ["healing", "شفا", "شفاء", "مرض", "تکلیف", "صحت", "cure", "health"],
    rizq: ["sustenance", "رزق", "روزی", "برکت", "provision", "barakah", "نعمت", "مال"],
    rabbana: ["rabbana", "ربنا"],
    rabbi: ["rabbi", "رب", "my lord"],
    sabr: ["patience", "صبر", "استقامت", "steadfast"],
    maghfirah: ["forgiveness", "مغفرت", "بخشش", "معافی", "غفر"],
    maghfirat: ["forgiveness", "مغفرت", "بخشش"],
    maafi: ["forgiveness", "معافی", "مغفرت", "بخش"],
    jannah: ["good_ending", "جنت", "paradise", "heaven"],
    ilm: ["knowledge", "علم", "حکمت", "wisdom"],
    hidayat: ["guidance", "ہدایت", "صراط", "straight path"],
    walidain: ["family", "والدین", "parents", "ماں باپ"],
    aulad: ["family", "اولاد", "ذریت", "offspring", "children"],
    hifazat: ["protection", "حفاظت", "پناہ", "protect"],
    namaz: ["صلا", "نماز", "prayer"],
    shukr: ["praise", "شکر", "حمد", "gratitude"]
  };

  function isRabbanaDua(d) {
    return !!(d && (d.type === "rabbana" || d.serial === 37));
  }

  function getExpandedSearchTerms(q) {
    const terms = new Set([q]);
    const words = q.split(/\s+/).filter(Boolean);
    for (const w of words) {
      if (DUA_SYNONYM_MAP[w]) {
        DUA_SYNONYM_MAP[w].forEach(t => terms.add(normalizeText(t)));
      }
    }
    if (DUA_SYNONYM_MAP[q]) {
      DUA_SYNONYM_MAP[q].forEach(t => terms.add(normalizeText(t)));
    }
    if (typeof window !== "undefined" && window.RomanUrduTranslator && typeof window.RomanUrduTranslator.expandQuery === "function") {
      try {
        const exp = window.RomanUrduTranslator.expandQuery(q) || [];
        exp.forEach(item => {
          const nt = normalizeText(item && item.term ? item.term : item);
          if (nt) terms.add(nt);
        });
      } catch (e) {}
    }
    return Array.from(terms).filter(Boolean);
  }

  function filterItems() {
    if (!duasData) return [];
    const starredList = getBookmarks();
    const q = normalizeText(searchQuery);
    const expandedTerms = q ? getExpandedSearchTerms(q) : [];

    return duasData.filter(d => {
      // 1. Quick Filter
      if (activeQuickFilter === "40_rabbana" && !isRabbanaDua(d)) return false;
      if (activeQuickFilter === "rabbi" && d.type !== "rabbi") return false;
      if (activeQuickFilter === "prophet" && d.type !== "prophetic") return false;
      if (activeQuickFilter === "believer" && (d.type === "prophetic" || isRabbanaDua(d))) return false;
      if (activeQuickFilter === "starred" && !starredList.includes(d.serial)) return false;

      // 2. Category Filter
      if (activeCategory !== "all" && d.category_id !== activeCategory) return false;

      // 3. Prophet Filter
      if (activeProphet !== "all") {
        if (!d.prophet_tag || !d.prophet_tag.includes(activeProphet)) return false;
      }

      // 4. Search Query (exact, diacritic-stripped, category/type tags, & Roman-Urdu synonyms)
      if (q) {
        const haystack = [
          `${d.surah_id}:${d.ayah_start}`,
          `${d.surah_id}:${d.ayah_end}`,
          d.type,
          isRabbanaDua(d) ? "rabbana" : "",
          d.category_id,
          d.category_name_en,
          d.category_name_ur,
          d.title_ur,
          d.title_en,
          d.surah_name_ar,
          d.surah_name_roman,
          d.arabic,
          d.urdu_kanzul_iman,
          d.urdu_kanzul_irfan,
          d.english,
          d.when_to_use_ur,
          d.when_to_use_en,
          d.purpose_virtue_ur,
          d.purpose_virtue_en,
          d.reason_for_revelation_ur,
          d.reason_for_revelation_en,
          d.speaker_ur,
          d.speaker
        ].map(normalizeText).filter(Boolean).join(" | ");

        if (!expandedTerms.some(term => haystack.includes(term))) {
          return false;
        }
      }

      return true;
    });
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

    /**
   * Format Sacred Arabic Verse with canonical End-of-Ayah Rosette Medallions
   * - Strips trailing waqf pause marks (e.g. \u06e0) to prevent glyph collisions
   * - Renders pure canonical Ayah numbers (e.g. 286 instead of 2:286)
   * - Supports multi-ayah duas by formatting each embedded rosette boundary
   */
  function formatArabicVerse(d) {
    if (!d || !d.arabic) return "";
    const raw = String(d.arabic).trim();
    let start = d.ayah_start;
    let end = d.ayah_end;

    // If start is missing, attempt parsing from ayah_coordinate (e.g. "2:286" -> 286, "3:191-192" -> 191..192)
    if (start === undefined || start === null) {
      const coord = String(d.ayah_coordinate || "");
      const match = coord.match(/:(\d+)(?:-(\d+))?/);
      if (match) {
        start = parseInt(match[1], 10);
        end = match[2] ? parseInt(match[2], 10) : start;
      }
    }

    // Helper to compute adaptive digit classes (1, 2, or 3 digits)
    const getDigitsClass = (n) => {
      const len = String(n).length;
      return len >= 3 ? " digits-3" : (len === 2 ? " digits-2" : " digits-1");
    };

    // Check if text contains pre-embedded \u06dd or ۝ rosettes
    if (raw.includes("\u06dd") || raw.includes("۝")) {
      let curr = start;
      const parts = raw.split(/[\u06dd۝]/);
      const res = [];
      for (let idx = 0; idx < parts.length; idx++) {
        const pClean = parts[idx].trim().replace(/[\s\-\u0615\u06D5-\u06DC\u06DF-\u06ED\u06E0\u06E2\u06E9]+$/, "");
        if (pClean) {
          res.push(escapeHtml(pClean));
        }
        if (idx < parts.length - 1) {
          const num = (curr !== undefined && curr !== null) ? String(curr) : "";
          const digitsClass = getDigitsClass(num);
          res.push(` <span class="dua-ayah-num${digitsClass}" data-ayah="${num}" role="button" tabindex="0" title="Ayah ${num}">${num}</span> `);
          if (curr !== undefined && curr !== null && (end === undefined || curr < end)) {
            curr++;
          }
        }
      }
      return res.join("").trim();
    } else {
      // Single Ayah: strip trailing pause marks & append single canonical rosette
      const pClean = raw.replace(/[\s\-\u0615\u06D5-\u06DC\u06DF-\u06ED\u06E0\u06E2\u06E9]+$/, "");
      const num = (start !== undefined && start !== null) ? String(start) : "";
      const digitsClass = getDigitsClass(num);
      return `${escapeHtml(pClean)} <span class="dua-ayah-num${digitsClass}" data-ayah="${num}" role="button" tabindex="0" title="Ayah ${num}">${num}</span>`;
    }
  }

  function syncGlobalTranslationDefault() {
    let mode = "ki_en";
    try {
      mode = (window.DisplaySettings && window.DisplaySettings.getTranslationMode()) ||
             localStorage.getItem("quran_translation_mode") || "ki_en";
    } catch (e) {}
    // Map global modes: ki_en, ki_only, kr_only, all3, en_only
    if (mode === "ki_only") defaultCardTrans = "iman";
    else if (mode === "kr_only") defaultCardTrans = "irfan";
    else if (mode === "en_only") defaultCardTrans = "english";
    else if (mode === "all3") defaultCardTrans = "all3";
    else defaultCardTrans = "ki_en";
  }

  function buildDuaCardHtml(d) {
    const isStarred = isBookmarked(d.serial);
    const isPlaying = currentlyPlayingSerial === d.serial;
    const cardTrans = cardTransState.get(d.serial) || defaultCardTrans;

    let typeBadgeHtml = "";
    if (isRabbanaDua(d)) typeBadgeHtml = `<span class="dua-type-tag">Rabbana</span>`;
    else if (d.type === "prophetic") typeBadgeHtml = `<span class="dua-type-tag">Prophetic</span>`;

    const speakerLabel = escapeHtml(d.speaker || d.speaker_ur || "Quran");
    const hasTafsir = !!(d.tafsir_full_ur || d.tafsir_snippet_ur);
    const snippetText = d.tafsir_snippet_ur || "";
    const fullText = d.tafsir_full_ur || snippetText;
    const isLongTafsir = fullText && snippetText && fullText.length > snippetText.length + 10;

    return `
      <article class="dua-card mode-${viewMode} ${isPlaying ? 'playing-now' : ''}" id="dua-card-${d.serial}" data-serial="${d.serial}" data-active-trans="${cardTrans}">
        <header class="dua-card-header">
          <div class="dua-meta-left">
            <span class="dua-serial-pill">#${d.serial}</span>
            <span class="dua-coord-pill">${escapeHtml(d.surah_name_roman)} • ${escapeHtml(d.ayah_coordinate)}</span>
            ${typeBadgeHtml}
            <span class="dua-speaker-tag">${speakerLabel}</span>
          </div>

          <!-- Compact 3-Icon Action Rail (48px invisible hitboxes via ::after) -->
          <div class="dua-header-actions card-icon-rail">
            <button type="button" class="card-icon-btn dua-header-btn play-btn ${isPlaying ? 'playing' : ''}" data-serial="${d.serial}" title="Recite Dua (${escapeHtml(d.ayah_coordinate)})" aria-label="Recite Dua">
              ${window.AtelierIcons ? window.AtelierIcons.icon(isPlaying ? 'pause' : 'play', 14) : (isPlaying ? '⏸' : '▶')}
            </button>
            <button type="button" class="card-icon-btn dua-header-btn star-btn ${isStarred ? 'starred' : ''}" data-serial="${d.serial}" title="${isStarred ? 'Remove Bookmark' : 'Bookmark Dua'}" aria-label="Bookmark Dua">
              ${window.AtelierIcons ? window.AtelierIcons.icon(isStarred ? 'starFilled' : 'star', 14) : (isStarred ? '★' : '☆')}
            </button>
            <div class="card-overflow-wrap">
              <button type="button" class="card-icon-btn card-overflow-trigger" data-serial="${d.serial}" title="More Actions" aria-label="More Dua Actions" aria-expanded="false">
                ${window.AtelierIcons ? window.AtelierIcons.icon('moreDots', 15) : '⋯'}
              </button>
              <div class="card-overflow-menu" role="menu">
                <button type="button" class="overflow-item dua-open-quran-btn" data-surah="${d.surah_id}" data-ayah="${d.ayah_start}">
                  <span>🔍 Open in Quran Reader ↗</span>
                </button>
                <button type="button" class="overflow-item dua-compare-toggle-btn" data-serial="${d.serial}">
                  <span>⚖️ Compare All 3 Translations</span>
                </button>
                <button type="button" class="overflow-item dua-note-btn" data-surah="${d.surah_id}" data-ayah="${d.ayah_start}">
                  <span>✍ Add Study Note</span>
                </button>
                <button type="button" class="overflow-item dua-copy-btn" data-serial="${d.serial}">
                  <span>📋 Copy Full Dua</span>
                </button>
                <button type="button" class="overflow-item dua-wa-btn" data-serial="${d.serial}">
                  <span>💬 Share on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Tier 1: Scriptural Core (Primary Hero) -->
        <div class="dua-arabic" dir="rtl">
          ${formatArabicVerse(d)}
        </div>

        <!-- Global Translation Stack (Flattened Editorial Layout) -->
        <div class="dua-translation-body">
          <div class="dua-tarjuma-grid">
            <div class="dua-tarjuma-pane iman">
              <div class="dua-tarjuma-text" dir="rtl">
                <span class="dua-inline-translator-tag iman" title="Imam Ahmad Raza Khan">کنز الایمان</span>
                ${escapeHtml(d.urdu_kanzul_iman)}
              </div>
            </div>

            <div class="dua-tarjuma-pane irfan">
              <div class="dua-tarjuma-text" dir="rtl">
                <span class="dua-inline-translator-tag irfan" title="Mufti Qasim Qadri">کنز العرفان</span>
                ${escapeHtml(d.urdu_kanzul_irfan)}
              </div>
            </div>
          </div>

          <div class="dua-english" dir="ltr">${escapeHtml(d.english)}</div>
        </div>

        <!-- 1-Tap Expandable Wisdom & Complete Sirat-ul-Jinan Exegesis Drawer -->
        <button type="button" class="dua-drawer-trigger ${viewMode === 'study' ? 'open' : ''}" id="dua-drawer-trigger-${d.serial}" data-serial="${d.serial}" aria-expanded="${viewMode === 'study'}">
          <span>💡 Wisdom &amp; Tafsir Context</span>
          <span class="drawer-chevron">▾</span>
        </button>

        <div class="dua-drawer-content ${viewMode === 'study' ? 'drawer-open' : ''}" id="dua-drawer-content-${d.serial}">
          <div class="dua-context-box">
            <div class="dua-tier-item occasion">
              <div class="dua-tier-icon">⏱️</div>
              <div class="dua-tier-content">
                <div class="dua-tier-heading">When to Recite</div>
                <div class="dua-tier-title-en">${escapeHtml(d.when_to_use_en)}</div>
                <div class="dua-tier-title-ur" dir="rtl">${escapeHtml(d.when_to_use_ur)}</div>
              </div>
            </div>

            <div class="dua-tier-item purpose">
              <div class="dua-tier-icon">🎯</div>
              <div class="dua-tier-content">
                <div class="dua-tier-heading">Purpose &amp; Spiritual Virtue</div>
                <div class="dua-tier-title-en">${escapeHtml(d.purpose_virtue_en)}</div>
                <div class="dua-tier-title-ur" dir="rtl">${escapeHtml(d.purpose_virtue_ur)}</div>
              </div>
            </div>

            <div class="dua-tier-item revelation">
              <div class="dua-tier-heading-row">
                <span class="dua-tier-icon">📖</span>
                <span class="dua-tier-heading">Reason for Revelation &amp; Sirat-ul-Jinan Tafsir ${d.tafsir_group_ref ? `(${escapeHtml(d.tafsir_group_ref)})` : ''}</span>
              </div>
              <div class="dua-tier-title-en">${escapeHtml(d.reason_for_revelation_en)}</div>
              <div class="dua-tier-title-ur" dir="rtl">${escapeHtml(d.reason_for_revelation_ur)}</div>
              ${hasTafsir ? `
                <div class="dua-tafsir-snippet" id="tafsir-snippet-${d.serial}" dir="rtl">
                  <div class="tafsir-preview-body">${escapeHtml(snippetText)}</div>
                  ${isLongTafsir ? `<div class="tafsir-full-body" style="display:none;">${escapeHtml(fullText)}</div>` : ''}
                </div>
                ${isLongTafsir ? `
                  <button type="button" class="dua-tafsir-toggle-btn" id="tafsir-toggle-btn-${d.serial}" data-serial="${d.serial}">
                    Read Full Sirat-ul-Jinan Tafsir ▾
                  </button>
                ` : ''}
              ` : ''}
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderList() {
    syncGlobalTranslationDefault();
    const container = document.getElementById("native-duas-list") || document.getElementById("duas-list-mount");
    const countBadge = document.getElementById("native-duas-count-badge") || document.getElementById("duas-count-badge");
    if (!container) return;

    currentFilteredItems = filterItems();
    renderedCount = 0;

    if (countBadge) {
      countBadge.textContent = `${currentFilteredItems.length} Duas`;
    }

    if (currentFilteredItems.length === 0) {
      container.innerHTML = `
        <div class="duas-empty-state">
          <div style="font-size: 2.5rem; margin-bottom: 12px;">🤲</div>
          <h3>No matching Duas found</h3>
          <p>Try adjusting your search query, prophet filter, or category selection.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = "";
    renderNextChunk();
  }

  function renderNextChunk() {
    const container = document.getElementById("native-duas-list") || document.getElementById("duas-list-mount");
    if (!container) return;

    const slice = currentFilteredItems.slice(renderedCount, renderedCount + CHUNK_SIZE);
    if (slice.length === 0) return;

    const html = slice.map(d => buildDuaCardHtml(d)).join("");
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;

    while (tempDiv.firstChild) {
      container.appendChild(tempDiv.firstChild);
    }

    renderedCount += slice.length;
  }

  function setupIntersectionObserver() {
    const sentinel = document.getElementById("native-duas-sentinel") || document.getElementById("duas-scroll-sentinel");
    if (!sentinel) return;

    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && renderedCount < currentFilteredItems.length) {
        renderNextChunk();
      }
    }, { rootMargin: "400px" });

    observer.observe(sentinel);
  }

  function applyTypographyAndModeStyles() {
    try {
      document.documentElement.style.setProperty("--dua-font-scale", fontScale.toString());

      const scope = document.getElementById("tab-duas") || document.body;
      if (fontFamily === "naskh") {
        scope.classList.add("font-mode-naskh");
      } else {
        scope.classList.remove("font-mode-naskh");
      }

      // Update Toolbar indicators if present
      const scaleDisplays = document.querySelectorAll(".dua-font-scale-val");
      scaleDisplays.forEach(el => {
        el.textContent = `${Math.round(fontScale * 100)}%`;
      });

      const fontToggles = document.querySelectorAll(".dua-font-toggle-btn");
      fontToggles.forEach(el => {
        el.textContent = fontFamily === "naskh" ? "Naskh" : "Nastaliq";
      });

      // Update View mode buttons
      const modeDevoBtns = document.querySelectorAll(".dua-mode-btn[data-mode='devotional']");
      modeDevoBtns.forEach(btn => btn.classList.toggle("active", viewMode === "devotional"));
      const modeStudyBtns = document.querySelectorAll(".dua-mode-btn[data-mode='study']");
      modeStudyBtns.forEach(btn => btn.classList.toggle("active", viewMode === "study"));
    } catch(e) {}
  }

  function bindEvents(scope) {
    if (!scope) scope = document;

    // Search input
    const searchInput = scope.querySelector("#native-duas-search") || scope.querySelector("#duas-search-input");
    const searchClear = scope.querySelector("#native-duas-search-clear") || scope.querySelector("#duas-search-clear");

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        if (searchClear) searchClear.style.display = searchQuery ? "flex" : "none";
        renderList();
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        searchClear.style.display = "none";
        renderList();
        searchInput.focus();
      });
    }

    // Quick filter pills
    const pills = scope.querySelectorAll(".duas-pill-btn");
    pills.forEach(p => {
      p.addEventListener("click", () => {
        playClickSfx();
        pills.forEach(x => x.classList.remove("active"));
        p.classList.add("active");
        activeQuickFilter = p.getAttribute("data-filter") || "all";
        renderList();
      });
    });

    // Category chips (if rendered as chips)
    const catChips = scope.querySelectorAll(".duas-cat-chip");
    catChips.forEach(c => {
      c.addEventListener("click", () => {
        playClickSfx();
        catChips.forEach(x => x.classList.remove("active"));
        c.classList.add("active");
        activeCategory = c.getAttribute("data-cat") || "all";
        // Sync dropdown if exists
        const catSelect = scope.querySelector("#duas-cat-select") || scope.querySelector("#native-duas-cat-select");
        if (catSelect) catSelect.value = activeCategory;
        renderList();
      });
    });

    // Category dropdown select
    const catSelect = scope.querySelector("#duas-cat-select") || scope.querySelector("#native-duas-cat-select");
    if (catSelect) {
      catSelect.addEventListener("change", (e) => {
        playClickSfx();
        activeCategory = e.target.value;
        renderList();
      });
    }

    // Prophet chips (if rendered as chips)
    const prophetChips = scope.querySelectorAll(".duas-prophet-chip");
    prophetChips.forEach(pr => {
      pr.addEventListener("click", () => {
        playClickSfx();
        prophetChips.forEach(x => x.classList.remove("active"));
        pr.classList.add("active");
        activeProphet = pr.getAttribute("data-prophet") || "all";
        // Sync dropdown if exists
        const prophetSelect = scope.querySelector("#duas-prophet-select") || scope.querySelector("#native-duas-prophet-select");
        if (prophetSelect) prophetSelect.value = activeProphet;
        renderList();
      });
    });

    // Prophet dropdown select
    const prophetSelect = scope.querySelector("#duas-prophet-select") || scope.querySelector("#native-duas-prophet-select");
    if (prophetSelect) {
      prophetSelect.addEventListener("change", (e) => {
        playClickSfx();
        activeProphet = e.target.value;
        renderList();
      });
    }

    // View Mode Switchers
    const modeBtns = scope.querySelectorAll(".dua-mode-btn");
    modeBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetMode = btn.getAttribute("data-mode");
        if (targetMode) setViewMode(targetMode);
      });
    });

    // Font Scaler Buttons
    const decBtn = scope.querySelector("#dua-font-dec") || scope.querySelector("#native-dua-font-dec");
    if (decBtn) {
      decBtn.addEventListener("click", () => setFontScale(-0.1));
    }
    const incBtn = scope.querySelector("#dua-font-inc") || scope.querySelector("#native-dua-font-inc");
    if (incBtn) {
      incBtn.addEventListener("click", () => setFontScale(0.1));
    }
    const resetBtn = scope.querySelector("#dua-font-reset") || scope.querySelector("#native-dua-font-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => setFontScale(0));
    }

    // Font Switcher (Nastaleeq / Naskh)
    const fontToggles = scope.querySelectorAll(".dua-font-toggle-btn");
    fontToggles.forEach(toggle => {
      toggle.addEventListener("click", () => toggleFontFamily());
    });

    // Collapsible Secondary Filters Drawer Toggle
    const filtersToggle = scope.querySelector("#native-duas-filters-toggle");
    const filtersDrawer = scope.querySelector("#native-duas-filters-drawer");
    if (filtersToggle && filtersDrawer && !filtersToggle._bound) {
      filtersToggle._bound = true;
      filtersToggle.addEventListener("click", () => {
        playClickSfx();
        const isOpen = filtersDrawer.classList.toggle("open");
        filtersToggle.classList.toggle("active", isOpen);
        filtersToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }
  }

  // Audio Playback (delegated cleanly to unified global AudioController)
  function togglePlayPause() {
    playClickSfx();
    if (!currentlyPlayingSerial) {
      if (currentFilteredItems && currentFilteredItems.length > 0) {
        playDua(currentFilteredItems[0].serial);
      }
      return;
    }
    if (window.AudioTartilCompanion) {
      window.AudioTartilCompanion.togglePlay();
    }
  }

  function closeAudioDock() {
    playClickSfx();
    if (window.AudioTartilCompanion) {
      window.AudioTartilCompanion.stop();
    }
    currentlyPlayingSerial = null;
    updatePlayingCardState();
  }

  function playDua(serial) {
    if (typeof serial === "undefined") {
      togglePlayPause();
      return;
    }
    playClickSfx();
    const d = duasData.find(x => x.serial === serial);
    if (!d) return;

    const controller = window.AudioTartilCompanion;
    if (controller && typeof controller.playRange === "function") {
      const started = controller.playRange(
        d.surah_id,
        d.ayah_start,
        d.ayah_end || d.ayah_start,
        {
          sourceType: "dua",
          serial: d.serial,
          label: `Dua #${d.serial} (${d.surah_name_roman})`,
          onStateChange: (st) => {
            if (st.isPlaying && st.meta && st.meta.sourceType === "dua") {
              currentlyPlayingSerial = st.meta.serial;
            } else if (!st.isPlaying || !st.meta || st.meta.sourceType !== "dua") {
              currentlyPlayingSerial = null;
            }
            updatePlayingCardState();
          }
        }
      );
      currentlyPlayingSerial = started ? d.serial : null;
      updatePlayingCardState();
      return;
    }
  }

  function updatePlayingCardState() {
    document.querySelectorAll(".dua-card").forEach(c => {
      const ser = parseInt(c.getAttribute("data-serial"), 10);
      const isPlay = ser === currentlyPlayingSerial;
      c.classList.toggle("playing-now", isPlay);
      const playBtn = c.querySelector(".play-btn");
      if (playBtn) {
        playBtn.classList.toggle("playing", isPlay);
        playBtn.innerHTML = window.AtelierIcons ? window.AtelierIcons.icon(isPlay ? 'pause' : 'play', 14) : (isPlay ? "⏸" : "▶");
      }
    });
  }

  function jumpToQuran(surahId, ayahNum) {
    playClickSfx();
    try {
      localStorage.setItem("quran_return_origin", JSON.stringify({
        originTab: "duas",
        originScrollY: window.scrollY,
        label: "Quranic Duas (78)"
      }));
    } catch(e) {}

    // Check if in SPA mode with CorpusEngine / QuranApp available
    if (typeof window.QuranApp !== "undefined" && typeof window.QuranApp.navigateToAyah === "function") {
      window.QuranApp.navigateToAyah(surahId, ayahNum);
      return;
    }

    if (window.CorpusEngine && typeof window.CorpusEngine.loadSurahDirect === "function") {
      // Trigger navigation tab to ayahs
      const tabBtn = document.querySelector('[data-tab="ayahs"]');
      if (tabBtn) tabBtn.click();
      window.CorpusEngine.loadSurahDirect(surahId, ayahNum);
      return;
    }

    // Fallback: Standalone redirection to index.html with parameters
    window.location.href = `index.html?surah=${surahId}&ayah=${ayahNum}&from=duas#ayahs`;
  }

  function copyDua(serial) {
    playClickSfx();
    const d = duasData.find(x => x.serial === serial);
    if (!d) return;

    const text = `🤲 [دعاؤں کا قرآنی انسائیکلوپیڈیا - دعا #${d.serial_ur}]
${d.arabic}

👑 کنز الایمان:
${d.urdu_kanzul_iman}

📖 کنز العرفان:
${d.urdu_kanzul_irfan}

🌐 English:
${d.english}

⏱️ کب پڑھیں؟: ${d.when_to_use_ur}
🎯 مقصد و فضیلت: ${d.purpose_virtue_ur}
📜 شانِ نزول: ${d.reason_for_revelation_ur}

📍 مقام: سورۃ ${d.surah_name_ar} (${d.surah_name_roman}) [${d.ayah_coordinate}]
Source: Quran Deep Analyzer`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast("Dua copied to clipboard.");
      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast("Dua copied to clipboard.");
  }

  function showToast(msg) {
    let toast = document.getElementById("duas-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "duas-toast";
      toast.className = "duas-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    if (toast._timer) clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  }

  function shareWhatsApp(serial) {
    playClickSfx();
    const d = duasData.find(x => x.serial === serial);
    if (!d) return;

    const text = `🤲 *دعاؤں کا قرآنی انسائیکلوپیڈیا*
*${d.title_ur}* [سورۃ ${d.surah_name_ar} ${d.ayah_coordinate}]

${d.arabic}

*کنز الایمان:*
${d.urdu_kanzul_iman}

*کنز العرفان:*
${d.urdu_kanzul_irfan}

⏱️ *کب پڑھیں؟:* ${d.when_to_use_ur}
🎯 *مقصد:* ${d.purpose_virtue_ur}
📜 *شانِ نزول:* ${d.reason_for_revelation_ur}`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  }

  function toggleTafsirSnippet(serial) {
    playClickSfx();
    const snippet = document.getElementById(`tafsir-snippet-${serial}`);
    const btn = document.getElementById(`tafsir-toggle-btn-${serial}`);
    if (snippet) {
      const expanded = snippet.classList.toggle("expanded");
      const previewEl = snippet.querySelector(".tafsir-preview-body");
      const fullEl = snippet.querySelector(".tafsir-full-body");
      if (previewEl && fullEl) {
        previewEl.style.display = expanded ? "none" : "block";
        fullEl.style.display = expanded ? "block" : "none";
      }
      if (btn) {
        btn.textContent = expanded ? "Show Compact Preview ▴" : "Read Full Sirat-ul-Jinan Tafsir ▾";
      }
    }
  }

  // In-Card Translation Switcher
  function switchCardTranslation(serial, transMode) {
    playClickSfx();
    cardTransState.set(serial, transMode);
    try {
      localStorage.setItem("quran_duas_default_trans", transMode);
      defaultCardTrans = transMode;
    } catch(e) {}

    const card = document.getElementById(`dua-card-${serial}`);
    if (card) {
      card.setAttribute("data-active-trans", transMode);
      const segments = card.querySelectorAll(".dua-segment-btn");
      segments.forEach(p => {
        p.classList.toggle("active", p.getAttribute("data-trans") === transMode);
      });
    }
  }

  // 1-Tap Expandable Drawer
  function toggleContextDrawer(serial) {
    playClickSfx();
    const content = document.getElementById(`dua-drawer-content-${serial}`);
    const trigger = document.getElementById(`dua-drawer-trigger-${serial}`);
    if (content) {
      const isOpen = content.classList.toggle("drawer-open");
      if (trigger) {
        trigger.classList.toggle("open", isOpen);
        trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      }
    }
  }

  // View Mode Switcher
  function setViewMode(mode) {
    playClickSfx();
    if (mode !== "devotional" && mode !== "study") return;
    viewMode = mode;
    try {
      localStorage.setItem("quran_duas_view_mode", mode);
    } catch(e) {}

    // Update all cards on screen
    document.querySelectorAll(".dua-card").forEach(c => {
      c.classList.remove("mode-devotional", "mode-study");
      c.classList.add(`mode-${mode}`);

      const trigger = c.querySelector(".dua-drawer-trigger");
      const content = c.querySelector(".dua-drawer-content");
      if (mode === "study") {
        if (trigger) {
          trigger.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
        }
        if (content) content.classList.add("drawer-open");
      } else {
        if (trigger) {
          trigger.classList.remove("open");
          trigger.setAttribute("aria-expanded", "false");
        }
        if (content) content.classList.remove("drawer-open");
      }
    });

    applyTypographyAndModeStyles();
  }

  function toggleViewMode() {
    setViewMode(viewMode === "devotional" ? "study" : "devotional");
  }

  // Font Scaler
  function setFontScale(delta) {
    playClickSfx();
    if (delta === 0) {
      fontScale = 1.0;
    } else {
      fontScale = Math.min(1.4, Math.max(0.85, Math.round((fontScale + delta) * 10) / 10));
    }
    try {
      localStorage.setItem("quran_duas_font_scale", fontScale.toString());
    } catch(e) {}
    applyTypographyAndModeStyles();
  }

  // Font Family Switcher
  function toggleFontFamily() {
    playClickSfx();
    fontFamily = (fontFamily === "nastaleeq") ? "naskh" : "nastaleeq";
    try {
      localStorage.setItem("quran_duas_font_family", fontFamily);
    } catch(e) {}
    applyTypographyAndModeStyles();
  }

  return {
    init: function () {
      initData();
      syncGlobalTranslationDefault();
      applyTypographyAndModeStyles();
      const scope = document.getElementById("tab-duas") || document;
      bindEvents(scope);

      // Single delegated handler on Duas list for compact action rails & overflow menus
      const listEl = document.getElementById("native-duas-list") || document.getElementById("duas-list-mount");
      if (listEl && !listEl._hasDuaDelegation) {
        listEl._hasDuaDelegation = true;
        listEl.addEventListener("click", (e) => {
          const trig = e.target.closest(".card-overflow-trigger");
          if (trig) {
            e.stopPropagation();
            const menu = trig.parentElement?.querySelector(".card-overflow-menu");
            if (menu) {
              const willOpen = !menu.classList.contains("open");
              document.querySelectorAll(".card-overflow-menu.open").forEach(m => m.classList.remove("open"));
              menu.classList.toggle("open", willOpen);
              trig.setAttribute("aria-expanded", willOpen ? "true" : "false");
            }
            return;
          }
          const ovItem = e.target.closest(".card-overflow-menu .overflow-item");
          if (ovItem) {
            ovItem.closest(".card-overflow-menu")?.classList.remove("open");
          }
          const playBtn = e.target.closest(".play-btn");
          if (playBtn) { playDua(parseInt(playBtn.dataset.serial, 10)); return; }
          const starBtn = e.target.closest(".star-btn");
          if (starBtn) { toggleBookmark(parseInt(starBtn.dataset.serial, 10)); return; }
          const openQBtn = e.target.closest(".dua-open-quran-btn");
          if (openQBtn) { jumpToQuran(parseInt(openQBtn.dataset.surah, 10), parseInt(openQBtn.dataset.ayah, 10)); return; }
          const cmpBtn = e.target.closest(".dua-compare-toggle-btn");
          if (cmpBtn) {
            const ser = parseInt(cmpBtn.dataset.serial, 10);
            const cur = cardTransState.get(ser) || defaultCardTrans;
            switchCardTranslation(ser, cur === "all3" ? defaultCardTrans : "all3");
            return;
          }
          const noteBtn = e.target.closest(".dua-note-btn");
          if (noteBtn && window.NotebookEngine) {
            const fn = window.NotebookEngine.openForAyah || window.NotebookEngine.openAyahNoteCreator;
            if (fn) fn.call(window.NotebookEngine, parseInt(noteBtn.dataset.surah, 10), parseInt(noteBtn.dataset.ayah, 10), "duas");
            return;
          }
          const copyBtn = e.target.closest(".dua-copy-btn");
          if (copyBtn) { copyDua(parseInt(copyBtn.dataset.serial, 10)); return; }
          const waBtn = e.target.closest(".dua-wa-btn");
          if (waBtn) { shareWhatsApp(parseInt(waBtn.dataset.serial, 10)); return; }
          const drwTrig = e.target.closest(".dua-drawer-trigger");
          if (drwTrig) { toggleContextDrawer(parseInt(drwTrig.dataset.serial, 10)); return; }
          const tafBtn = e.target.closest(".dua-tafsir-toggle-btn");
          if (tafBtn) { toggleTafsirSnippet(parseInt(tafBtn.dataset.serial, 10)); return; }
        });
      }

      if (typeof window !== "undefined" && !window._duasGlobalEventsBound) {
        window._duasGlobalEventsBound = true;
        window.addEventListener("quran:display-changed", () => {
          syncGlobalTranslationDefault();
          applyTypographyAndModeStyles();
          renderList();
        });
      }

      renderList();
      setupIntersectionObserver();
      initialized = true;
    },

    onTabActivated: function () {
      applyTypographyAndModeStyles();
      if (!initialized) {
        this.init();
      } else {
        renderList();
      }
    },

    playDua: playDua,
    togglePlayPause: togglePlayPause,
    closeAudioDock: closeAudioDock,
    showToast: showToast,
    getCurrentlyPlayingSerial: () => currentlyPlayingSerial,
    jumpToQuran: jumpToQuran,
    toggleStar: toggleBookmark,
    copyDua: copyDua,
    shareWhatsApp: shareWhatsApp,
    toggleTafsirSnippet: toggleTafsirSnippet,
    switchCardTranslation: switchCardTranslation,
    toggleContextDrawer: toggleContextDrawer,
    setViewMode: setViewMode,
    toggleViewMode: toggleViewMode,
    setFontScale: setFontScale,
    toggleFontFamily: toggleFontFamily,
    getViewMode: () => viewMode,
    getFontScale: () => fontScale,
    getFontFamily: () => fontFamily,
    formatArabicVerse: formatArabicVerse,
    buildDuaCardHtml: buildDuaCardHtml,

    setSearchQuery: function(q) {
      searchQuery = q;
      const searchInput = document.getElementById("native-duas-search") || document.getElementById("duas-search-input");
      if (searchInput) searchInput.value = q;
      renderList();
    }
  };
});
