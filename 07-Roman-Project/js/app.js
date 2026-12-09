/**
 * ============================================================================
 * ROMAN URDU ISLAMIC LIBRARY — EDITORIAL SCHOLAR READER ENGINE (v2.0)
 * ============================================================================
 * Architecture:
 *   - Pure Zero-Box Book Canvas with Semantic Kickers & BiDi Isolation
 *   - Constant 54px Anti-Hysteresis Sticky Header + Hairline Progress Bar
 *   - Quiet Tap Block Action Pill (Single-Mas'ala/Hadith Copy, WhatsApp, Highlight, Note, Tray)
 *   - Interactive Footnote Bottom Sheet & Chapter Outline Jumper
 *   - Per-Book Auto-Resume, Chapter Completion Checkmarks, JSON Backup, Wake Lock
 *   - Phonetic Roman-Urdu BM25 Search Integration & In-Chapter Find Bar
 *   - Strict Per-Module Try/Catch Bootloader & Zero-Music Procedural Web Audio SFX
 * ============================================================================
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "roman_lib_v2_settings",
    PROGRESS: "roman_lib_v2_progress",
    BOOKMARKS: "roman_lib_v2_bookmarks",
    HIGHLIGHTS: "roman_lib_v2_highlights",
    NOTES: "roman_lib_v2_notes",
    COMPLETED: "roman_lib_v2_completed",
    BASKET: "roman_lib_v2_basket"
  };

  const THEME_META_COLORS = {
    amoled: "#000000",
    obsidian: "#0b0f17",
    sepia: "#f8f1e3",
    light: "#faf9f6"
  };

  const HIGHLIGHT_CYCLE = ["", "amber", "emerald", "sky"];
  const SUGGESTED_TOPICS = ["Wudu", "Nikah", "Libas", "Khana", "Gheebat", "Haiz", "Angoothi", "Salaam", "Namaz", "Walidain"];

  const AppState = {
    currentBookId: "bahar_e_shariat_16",
    currentChapterIndex: 0,
    chapterFilter: "all", // "all" | "masala" | "hadees"
    langMode: "ro",       // "ro" | "ur" | "both" (for bilingual books)
    selectedBlockId: null,
    activeFnId: null,
    zenMode: false,

    // Search Studio filters
    searchBook: "all",
    searchType: "all",
    searchQuery: "",

    // In-chapter find state
    findMatches: [],
    findCursor: -1,

    // User preferences
    settings: {
      theme: "amoled",
      fontFamily: "serif",
      urFont: "nastaliq",
      langMode: "ro",
      fontSize: 17,
      measure: "balanced",
      space: "balanced",
      align: "left",
      soundEnabled: true,
      wakeLockDesired: false
    },

    // Persistent study data
    progressByBook: {}, // { bookId: { chIdx, blockId, title } }
    bookmarks: [],      // [{ id, bookId, bookTitle, chapterIndex, title, subtitle }]
    highlights: {},     // { blockId: "amber" | "emerald" | "sky" }
    notes: {},          // { blockId: { text, bookId, bookTitle, chapterIndex, chapterTitle, preview, updatedAt } }
    completedChapters: {}, // { chapterId: true }
    basket: []          // [{ id, bookId, bookTitle, chapterTitle, label, text, type }]
  };

  const DOM = {};
  let wakeLockSentinel = null;

  // ==========================================================================
  // DIRECTIVE 7: PROCEDURAL WEB AUDIO SFX (STRICTLY ZERO MUSIC)
  // ==========================================================================
  const SoundFX = {
    ctx: null,
    init() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) { /* AudioContext optional */ }
    },
    resume() {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },
    playClick() {
      if (!AppState.settings.soundEnabled || !this.ctx) return;
      try {
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.028);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.03);
      } catch (e) {}
    },
    playChime() {
      if (!AppState.settings.soundEnabled || !this.ctx) return;
      try {
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(990, now + 0.07);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.29);
      } catch (e) {}
    }
  };

  // ==========================================================================
  // HELPERS
  // ==========================================================================
  function escapeHTML(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function getLibrary() {
    return window.ROMAN_LIBRARY_DATA || { books: [] };
  }

  function getBookById(bookId) {
    const books = getLibrary().books || [];
    return books.find((b) => b.id === bookId) || books[0] || null;
  }

  function getCurrentBook() {
    return getBookById(AppState.currentBookId);
  }

  function getCurrentChapter() {
    const book = getCurrentBook();
    if (!book || !Array.isArray(book.chapters) || book.chapters.length === 0) return null;
    return book.chapters[AppState.currentChapterIndex] || book.chapters[0];
  }

  let toastTimer = null;
  function showToast(msg, symbol = "✓") {
    if (!DOM.toastBanner || !DOM.toastMessage) return;
    if (DOM.toastIcon) DOM.toastIcon.textContent = symbol;
    DOM.toastMessage.textContent = msg;
    DOM.toastBanner.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => DOM.toastBanner.classList.remove("show"), 2600);
  }

  async function copyToClipboard(text, successMsg = "Copied to clipboard!") {
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {
        ok = false;
      }
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-99999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) {
        ok = false;
      }
    }
    if (ok) {
      SoundFX.playChime();
      showToast(successMsg, "✓");
    } else {
      showToast("Copy blocked by browser", "!");
    }
    return ok;
  }

  function shareToWhatsApp(text) {
    SoundFX.playClick();
    const encoded = encodeURIComponent(text);
    window.location.href = `whatsapp://send?text=${encoded}`;
  }

  function buildShareUrl(bookId, chapterId, blockId) {
    const base = "https://hamidgazi.github.io/app-portal/07-Roman-Project/";
    return `${base}#${bookId}/${chapterId}${blockId ? "#" + blockId : ""}`;
  }

  function getActiveLangMode(book) {
    if (!book || !book.isBilingual) return "ro";
    return AppState.langMode || "ro";
  }

  function formatBlockCitation(book, chapter, block) {
    const mode = getActiveLangMode(book);
    const refParts = [book.title, chapter.title];
    if (block.label) refParts.push(block.label);

    let body = "";
    if (mode === "ur" && block.text_ur) {
      body = block.text_ur.trim();
    } else if (mode === "both" && block.text_ur && block.text && block.type !== "arabic") {
      body = `${block.text_ur.trim()}\n\n${block.text.trim()}`;
    } else {
      body = (block.text || block.text_ur || "").trim();
      if (block.type === "masala" || block.type === "hadees") {
        body = body.replace(/^([^:]{2,26}:)/, "*$1*");
      }
    }
    const chLabel = mode === "ur" && chapter.title_urdu ? `${book.title_urdu || book.title} • ${chapter.title_urdu}` : refParts.join(" • ");
    return `${body}\n\n— *${chLabel}*\n🔗 ${buildShareUrl(book.id, chapter.id, block.id)}`;
  }

  function formatChapterForWhatsApp(book, chapter) {
    const mode = getActiveLangMode(book);
    let out = mode === "ur" && chapter.title_urdu
      ? `*${book.title_urdu || book.title}*\n*${chapter.title_urdu}*\n`
      : `*${book.title}*\n*${chapter.title}*\n`;
    if (mode !== "ur" && chapter.title_urdu) out += `${chapter.title_urdu}\n`;
    if (chapter.subtitle) out += `_${chapter.subtitle}_\n`;
    out += `==============================\n\n`;

    (chapter.blocks || []).forEach((b) => {
      const roTxt = (b.text || "").trim();
      const urTxt = (b.text_ur || "").trim();
      if (!roTxt && !urTxt) return;

      if (b.type === "arabic") {
        out += `${roTxt || urTxt}\n\n`;
      } else if (mode === "ur" && urTxt) {
        out += b.type === "heading" ? `*${urTxt}*\n\n` : `${urTxt}\n\n`;
      } else if (mode === "both" && urTxt && roTxt) {
        out += `${urTxt}\n${roTxt}\n\n`;
      } else if (b.type === "heading") {
        out += `*${roTxt}*\n\n`;
      } else if (b.type === "quote" || b.type === "tarjuma") {
        out += `> ${roTxt}\n\n`;
      } else {
        out += `${roTxt}\n\n`;
      }
    });

    if (chapter.hawala) out += `Hawala: ${chapter.hawala}\n`;
    out += `==============================\n`;
    out += `Roman Urdu Islamic Library • ${buildShareUrl(book.id, chapter.id)}`;
    return out;
  }

  // ==========================================================================
  // PERSISTENCE LAYER
  // ==========================================================================
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function initPersistence() {
    const savedSettings = readJSON(STORAGE_KEYS.SETTINGS, null);
    if (savedSettings) {
      AppState.settings = Object.assign({}, AppState.settings, savedSettings);
      if (savedSettings.langMode) AppState.langMode = savedSettings.langMode;
    }
    AppState.progressByBook = readJSON(STORAGE_KEYS.PROGRESS, {});
    AppState.bookmarks = readJSON(STORAGE_KEYS.BOOKMARKS, []);
    AppState.highlights = readJSON(STORAGE_KEYS.HIGHLIGHTS, {});
    AppState.notes = readJSON(STORAGE_KEYS.NOTES, {});
    AppState.completedChapters = readJSON(STORAGE_KEYS.COMPLETED, {});
    AppState.basket = readJSON(STORAGE_KEYS.BASKET, []);

    // Backward-compat migration from old v1 keys if present and v2 empty
    if (!AppState.bookmarks.length) {
      const oldBm = readJSON("roman_reader_bookmarks", []);
      if (Array.isArray(oldBm) && oldBm.length) {
        AppState.bookmarks = oldBm;
        writeJSON(STORAGE_KEYS.BOOKMARKS, oldBm);
      }
    }
  }

  function saveProgress(blockId) {
    const book = getCurrentBook();
    const ch = getCurrentChapter();
    if (!book || !ch) return;
    AppState.progressByBook[book.id] = {
      chIdx: AppState.currentChapterIndex,
      chId: ch.id,
      blockId: blockId || "",
      title: ch.title,
      updatedAt: Date.now()
    };
    AppState.progressByBook._lastBookId = book.id;
    writeJSON(STORAGE_KEYS.PROGRESS, AppState.progressByBook);
  }

  function updateBookProgressBadges() {
    const books = getLibrary().books || [];
    books.forEach((b) => {
      const el = document.querySelector(`[data-progress-book="${b.id}"]`);
      if (!el) return;
      const total = b.chapters.length;
      const done = b.chapters.filter((ch) => AppState.completedChapters[ch.id]).length;
      el.textContent = done > 0 ? `${done}/${total} Read` : `${total} ${b.id === "ghalat_fehmiyan" ? "Topics" : "Bab"}`;
    });
  }

  function renderResumeStrip() {
    if (!DOM.resumeStrip || !DOM.resumeStripTitle) return;
    const book = getCurrentBook();
    if (!book) return;
    const prog = AppState.progressByBook[book.id];
    if (prog && typeof prog.chIdx === "number" && (prog.chIdx > 0 || prog.blockId)) {
      const targetCh = book.chapters[prog.chIdx];
      if (targetCh && (prog.chIdx !== AppState.currentChapterIndex)) {
        DOM.resumeStripTitle.textContent = targetCh.title;
        DOM.resumeStrip.style.display = "flex";
        return;
      }
    }
    DOM.resumeStrip.style.display = "none";
  }

  // ==========================================================================
  // THEME, TYPOGRAPHY & WAKE LOCK
  // ==========================================================================
  function applyAllSettings(persist = true) {
    const s = AppState.settings;
    const root = document.documentElement;
    root.setAttribute("data-theme", s.theme);
    root.setAttribute("data-font-family", s.fontFamily);
    root.setAttribute("data-ur-font", s.urFont || "nastaliq");
    root.setAttribute("data-measure", s.measure);
    root.setAttribute("data-space", s.space);
    root.setAttribute("data-align", s.align);
    root.style.setProperty("--base-font-size", `${s.fontSize}px`);

    if (DOM.metaThemeColor && THEME_META_COLORS[s.theme]) {
      DOM.metaThemeColor.setAttribute("content", THEME_META_COLORS[s.theme]);
    }
    if (DOM.fontSizeVal) DOM.fontSizeVal.textContent = `${s.fontSize}px`;
    if (DOM.fontSizeReadout) DOM.fontSizeReadout.textContent = `${s.fontSize}px`;
    if (DOM.soundToggle) DOM.soundToggle.checked = !!s.soundEnabled;
    if (DOM.wakeLockToggle) DOM.wakeLockToggle.checked = !!s.wakeLockDesired;

    document.querySelectorAll("[data-theme-val]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-theme-val") === s.theme);
    });
    document.querySelectorAll("[data-font-family-val]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-font-family-val") === s.fontFamily);
    });
    document.querySelectorAll("[data-ur-font-val]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-ur-font-val") === (s.urFont || "nastaliq"));
    });
    document.querySelectorAll("[data-measure-val]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-measure-val") === s.measure);
    });
    document.querySelectorAll("[data-space-val]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-space-val") === s.space);
    });
    document.querySelectorAll("[data-align-val]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-align-val") === s.align);
    });

    if (persist) writeJSON(STORAGE_KEYS.SETTINGS, s);
  }

  async function syncWakeLock() {
    if (!("wakeLock" in navigator)) return;
    try {
      if (AppState.settings.wakeLockDesired && document.visibilityState === "visible") {
        if (!wakeLockSentinel) {
          wakeLockSentinel = await navigator.wakeLock.request("screen");
          wakeLockSentinel.addEventListener("release", () => {
            wakeLockSentinel = null;
          });
        }
      } else if (wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (e) {}
  }

  function initThemeAndTypography() {
    applyAllSettings(false);

    document.querySelectorAll("[data-theme-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.settings.theme = btn.getAttribute("data-theme-val");
        applyAllSettings(true);
      });
    });

    document.querySelectorAll("[data-font-family-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.settings.fontFamily = btn.getAttribute("data-font-family-val");
        applyAllSettings(true);
      });
    });

    document.querySelectorAll("[data-ur-font-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.settings.urFont = btn.getAttribute("data-ur-font-val");
        applyAllSettings(true);
      });
    });

    document.querySelectorAll("[data-measure-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.settings.measure = btn.getAttribute("data-measure-val");
        applyAllSettings(true);
      });
    });

    document.querySelectorAll("[data-space-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.settings.space = btn.getAttribute("data-space-val");
        applyAllSettings(true);
      });
    });

    document.querySelectorAll("[data-align-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.settings.align = btn.getAttribute("data-align-val");
        applyAllSettings(true);
      });
    });

    if (DOM.fontDecBtn) {
      DOM.fontDecBtn.addEventListener("click", () => {
        SoundFX.playClick();
        if (AppState.settings.fontSize > 14) {
          AppState.settings.fontSize -= 1;
          applyAllSettings(true);
        }
      });
    }

    if (DOM.fontIncBtn) {
      DOM.fontIncBtn.addEventListener("click", () => {
        SoundFX.playClick();
        if (AppState.settings.fontSize < 24) {
          AppState.settings.fontSize += 1;
          applyAllSettings(true);
        }
      });
    }

    if (DOM.soundToggle) {
      DOM.soundToggle.addEventListener("change", function () {
        AppState.settings.soundEnabled = this.checked;
        applyAllSettings(true);
        if (this.checked) SoundFX.playClick();
      });
    }

    if (DOM.wakeLockToggle) {
      DOM.wakeLockToggle.addEventListener("change", function () {
        SoundFX.playClick();
        AppState.settings.wakeLockDesired = this.checked;
        applyAllSettings(true);
        syncWakeLock();
        showToast(this.checked ? "Screen Wake Lock enabled" : "Screen Wake Lock off", "☀");
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && AppState.settings.wakeLockDesired) {
        syncWakeLock();
      }
    });
  }

  // ==========================================================================
  // ZERO-BOX EDITORIAL RENDERER (SINGLE-SCRIPT + PARALLEL BILINGUAL)
  // ==========================================================================
  function syncBilingualBodyClasses(book) {
    const isBi = Boolean(book && book.isBilingual);
    const mode = getActiveLangMode(book);
    document.body.classList.toggle("is-bilingual-book", isBi);
    document.body.classList.toggle("bilingual-both-mode", isBi && mode === "both");
    document.body.classList.toggle("bilingual-ur-mode", isBi && mode === "ur");
    if (DOM.headerLangLabel) {
      DOM.headerLangLabel.textContent = mode === "ur" ? "اُردو" : mode === "both" ? "2×" : "Ro";
    }
  }

  function setLangMode(newMode, preserveScroll = true) {
    const allowed = ["ro", "ur", "both"];
    if (!allowed.includes(newMode) || AppState.langMode === newMode) return;

    // Anchor top visible block so switching script preserves exact scroll spot
    let anchorId = null;
    let anchorDelta = 0;
    if (preserveScroll) {
      const blocks = document.querySelectorAll("#article-viewport .prose-block");
      for (let i = 0; i < blocks.length; i++) {
        const rect = blocks[i].getBoundingClientRect();
        if (rect.bottom > 64) {
          anchorId = blocks[i].getAttribute("data-block-id");
          anchorDelta = rect.top;
          break;
        }
      }
    }

    AppState.langMode = newMode;
    AppState.settings.langMode = newMode;
    writeJSON(STORAGE_KEYS.SETTINGS, AppState.settings);
    renderCurrentArticle();

    if (preserveScroll && anchorId) {
      const targetEl = document.getElementById(anchorId);
      if (targetEl) {
        const newTop = targetEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, newTop - anchorDelta), behavior: "instant" });
      }
    }
  }

  function renderSingleRomanInner(block) {
    if (block.type === "arabic") {
      return `<div class="arabic-matn" dir="rtl" lang="ar">${block.html || escapeHTML(block.text)}</div>`;
    }
    if (block.type === "table") {
      const ths = (block.headers || []).map((h) => `<th>${h}</th>`).join("");
      const trs = (block.rows || []).map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
      return `<div class="naqsh-table-wrap"><table class="naqsh-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
    }
    if (block.type === "heading") return `<h3 class="article-heading">${block.html || escapeHTML(block.text)}</h3>`;
    if (block.type === "sher") return `<div class="block-sher">${block.html || escapeHTML(block.text)}</div>`;
    if (block.type === "tarjuma") return `<p class="article-p block-tarjuma">${block.html || escapeHTML(block.text)}</p>`;
    if (block.type === "quote") return `<blockquote class="article-quote">${block.html || escapeHTML(block.text)}</blockquote>`;
    if (block.type === "list") return `<div class="article-p">${block.html || escapeHTML(block.text)}</div>`;
    if (block.type === "masala") return `<p class="article-p block-masala">${block.html || escapeHTML(block.text)}</p>`;
    if (block.type === "hadees") return `<p class="article-p block-hadees">${block.html || escapeHTML(block.text)}</p>`;
    return `<p class="article-p">${block.html || escapeHTML(block.text)}</p>`;
  }

  function renderSingleUrduInner(block) {
    const content = block.html_ur || escapeHTML(block.text_ur || block.text || "");
    if (block.type === "heading") return `<h3 class="article-heading-ur" dir="rtl" lang="ur">${content}</h3>`;
    if (block.type === "sher") return `<div class="block-sher-ur" dir="rtl" lang="ur">${content}</div>`;
    if (block.type === "tarjuma") return `<p class="article-p-ur block-tarjuma" dir="rtl" lang="ur">${content}</p>`;
    if (block.type === "quote") return `<blockquote class="article-p-ur block-quote" dir="rtl" lang="ur">${content}</blockquote>`;
    return `<p class="article-p-ur" dir="rtl" lang="ur">${content}</p>`;
  }

  function renderBlockHTML(block, book) {
    const hlColor = AppState.highlights[block.id];
    const hlClass = hlColor ? ` user-hl-${hlColor}` : "";
    const selectedClass = AppState.selectedBlockId === block.id ? " block-selected" : "";
    const userNote = AppState.notes[block.id];
    const mode = getActiveLangMode(book);

    let inner = "";
    if (block.type === "arabic" || block.type === "table" || !book || !book.isBilingual) {
      inner = renderSingleRomanInner(block);
    } else if (mode === "ur") {
      inner = block.html_ur ? renderSingleUrduInner(block) : renderSingleRomanInner(block);
    } else if (mode === "both") {
      if (block.html_ur && block.html) {
        if (block.type === "heading") {
          inner = `
            <div class="bilingual-pair pair-heading">
              <h3 class="article-heading-ur pair-ur" dir="rtl" lang="ur">${block.html_ur}</h3>
              <h3 class="article-heading pair-ro">${block.html}</h3>
            </div>`;
        } else if (block.type === "sher") {
          inner = `
            <div class="bilingual-pair">
              <div class="block-sher-ur pair-ur" dir="rtl" lang="ur">${block.html_ur}</div>
              <div class="block-sher pair-ro">${block.html}</div>
            </div>`;
        } else {
          inner = `
            <div class="bilingual-pair">
              <p class="article-p-ur pair-ur" dir="rtl" lang="ur">${block.html_ur}</p>
              <p class="article-p pair-ro">${block.html}</p>
            </div>`;
        }
      } else {
        inner = renderSingleRomanInner(block);
      }
    } else {
      inner = renderSingleRomanInner(block);
    }

    const noteHtml = userNote
      ? `<div class="inline-user-note" data-edit-note="${escapeHTML(block.id)}"><strong>Note:</strong> ${escapeHTML(userNote.text)}</div>`
      : "";

    return `<div class="prose-block${hlClass}${selectedClass}" id="${escapeHTML(block.id)}" data-block-id="${escapeHTML(block.id)}">${inner}${noteHtml}</div>`;
  }

  function renderCurrentArticle(scrollTargetBlockId = null) {
    if (!DOM.articleContainer) return;
    const book = getCurrentBook();
    const chapter = getCurrentChapter();
    if (!book || !chapter) {
      DOM.articleContainer.innerHTML = `<div class="empty-state">No book data available.</div>`;
      return;
    }

    syncBilingualBodyClasses(book);
    const activeMode = getActiveLangMode(book);
    const totalChapters = book.chapters.length;
    const currentNum = AppState.currentChapterIndex + 1;
    const isBookmarked = isChapterBookmarked(chapter.id);
    const isCompleted = !!AppState.completedChapters[chapter.id];
    const activeHeaderTitle = (activeMode === "ur" && chapter.title_urdu) ? chapter.title_urdu : chapter.title;

    // Update Constant 54px Sticky Header
    if (DOM.readingBookBadge) DOM.readingBookBadge.textContent = book.shortCode || "LIB";
    if (DOM.readingTitle) DOM.readingTitle.textContent = activeHeaderTitle;
    if (DOM.readingSub) {
      const readMin = chapter.readingMinutes || 1;
      DOM.readingSub.textContent = `Ch ${currentNum}/${totalChapters} • ${readMin} min${isCompleted ? " • Read" : ""}`;
    }

    if (DOM.dockPrevBtn) DOM.dockPrevBtn.disabled = AppState.currentChapterIndex === 0;
    if (DOM.dockNextBtn) DOM.dockNextBtn.disabled = AppState.currentChapterIndex === totalChapters - 1;
    if (DOM.dockIndicatorTitle) DOM.dockIndicatorTitle.textContent = activeHeaderTitle;
    if (DOM.dockIndicatorSub) {
      const outlineCount = (chapter.outline || []).length;
      DOM.dockIndicatorSub.textContent = outlineCount > 0 ? `${currentNum}/${totalChapters} • ${outlineCount} Sections` : `${currentNum} of ${totalChapters} • Index`;
    }

    // Bilingual 3-Way Mode Switcher inside Article Header
    let bilingualSwitcherHTML = "";
    if (book.isBilingual) {
      bilingualSwitcherHTML = `
        <div class="bilingual-mode-bar" role="tablist" aria-label="Reading Language Mode">
          <button type="button" class="lang-seg-btn ${activeMode === "ro" ? "active" : ""}" data-lang-mode="ro" role="tab" aria-selected="${activeMode === "ro"}">Roman Urdu</button>
          <button type="button" class="lang-seg-btn ${activeMode === "ur" ? "active" : ""}" data-lang-mode="ur" role="tab" aria-selected="${activeMode === "ur"}">اُردو (Urdu)</button>
          <button type="button" class="lang-seg-btn ${activeMode === "both" ? "active" : ""}" data-lang-mode="both" role="tab" aria-selected="${activeMode === "both"}">Both (دونوں)</button>
        </div>
      `;
    }

    // Chapter Filter Strip (Only shown for chapters with multiple Masail or Hadiths)
    const hasFilterable = (chapter.masailCount || 0) >= 3 || (chapter.hadeesCount || 0) >= 3;
    let filterStripHTML = "";
    if (hasFilterable) {
      filterStripHTML = `
        <div class="chapter-mode-strip" role="tablist" aria-label="Filter chapter content">
          <button type="button" class="mode-pill-mini ${AppState.chapterFilter === "all" ? "active" : ""}" data-ch-filter="all">All Prose</button>
          ${chapter.masailCount > 0 ? `<button type="button" class="mode-pill-mini ${AppState.chapterFilter === "masala" ? "active" : ""}" data-ch-filter="masala">Masail (${chapter.masailCount})</button>` : ""}
          ${chapter.hadeesCount > 0 ? `<button type="button" class="mode-pill-mini ${AppState.chapterFilter === "hadees" ? "active" : ""}" data-ch-filter="hadees">Ahadith (${chapter.hadeesCount})</button>` : ""}
        </div>
      `;
    } else {
      AppState.chapterFilter = "all";
    }

    const showRoTitle = activeMode !== "ur";
    const showUrTitle = Boolean(chapter.title_urdu && (activeMode === "ur" || activeMode === "both" || !book.isBilingual));

    const headerHTML = `
      <header class="article-header">
        <div class="article-top-meta">
          <span class="book-category-badge">${escapeHTML(book.badge || "Islamic Classic")}</span>
          <span class="article-seq-indicator">${escapeHTML(book.title)} • ${currentNum} of ${totalChapters} • ${chapter.readingMinutes || 1} min read</span>
        </div>
        ${showRoTitle ? `<h1 class="article-title">${escapeHTML(chapter.title)}</h1>` : ""}
        ${showUrTitle ? `<div class="article-urdu-title" dir="rtl" lang="ur">${escapeHTML(chapter.title_urdu)}</div>` : ""}
        ${chapter.subtitle && showRoTitle ? `<div class="article-subtitle">${escapeHTML(chapter.subtitle)}</div>` : ""}
        ${chapter.hawala ? `<div class="article-hawala">${escapeHTML(chapter.hawala)}</div>` : ""}
        ${bilingualSwitcherHTML}
        ${filterStripHTML}
      </header>
    `;

    const allBlocks = chapter.blocks || [];
    const blocksToShow =
      AppState.chapterFilter === "all"
        ? allBlocks
        : allBlocks.filter((b) => b.type === AppState.chapterFilter);

    let proseHTML = `<div class="article-prose">`;
    if (blocksToShow.length === 0) {
      proseHTML += `<div class="empty-state">No ${escapeHTML(AppState.chapterFilter)} items in this chapter.</div>`;
    } else {
      blocksToShow.forEach((blk) => {
        proseHTML += renderBlockHTML(blk, book);
      });
    }

    proseHTML += `
      <footer class="article-footer-colophon">
        <div class="footer-divider-ornament">✦ ✦ ✦</div>
        <div class="footer-actions-wrap">
          <button type="button" class="article-action-btn btn-primary-action" id="btn-footer-copy">Copy Full Chapter</button>
          <button type="button" class="article-action-btn" id="btn-footer-share">WhatsApp Share</button>
          <button type="button" class="article-action-btn" id="btn-footer-complete">${isCompleted ? "Completed ✓" : "Mark Complete"}</button>
          <button type="button" class="article-action-btn" id="btn-footer-bookmark">${isBookmarked ? "Saved ★" : "Bookmark ☆"}</button>
        </div>
        <div class="footer-colophon-text">
          <strong>${escapeHTML(book.title)}</strong> • ${escapeHTML(book.author || "")}<br>
          Roman Urdu Islamic Library • Curated by Hamid Gazi (Surat)
        </div>
      </footer>
    </div>`;

    DOM.articleContainer.innerHTML = headerHTML + proseHTML;
    attachArticleListeners(book, chapter);
    updateChapterMenuState();
    renderTOCDrawers();
    renderResumeStrip();
    updateBookProgressBadges();

    if (scrollTargetBlockId) {
      scrollToBlockAndFlash(scrollTargetBlockId);
    }
  }

  function scrollToBlockAndFlash(blockId) {
    setTimeout(() => {
      const el = document.getElementById(blockId);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      el.classList.remove("block-flash");
      void el.offsetWidth;
      el.classList.add("block-flash");
    }, 60);
  }

  function attachArticleListeners(book, chapter) {
    // Bilingual 3-way language mode switcher
    DOM.articleContainer.querySelectorAll("[data-lang-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        setLangMode(btn.getAttribute("data-lang-mode"), true);
      });
    });

    // Filter pills inside long chapters
    DOM.articleContainer.querySelectorAll("[data-ch-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.chapterFilter = btn.getAttribute("data-ch-filter");
        renderCurrentArticle();
      });
    });

    const fCopy = document.getElementById("btn-footer-copy");
    if (fCopy) {
      fCopy.addEventListener("click", () => {
        copyToClipboard(formatChapterForWhatsApp(book, chapter), "Full chapter copied for WhatsApp!");
      });
    }
    const fShare = document.getElementById("btn-footer-share");
    if (fShare) {
      fShare.addEventListener("click", () => shareToWhatsApp(formatChapterForWhatsApp(book, chapter)));
    }
    const fComp = document.getElementById("btn-footer-complete");
    if (fComp) {
      fComp.addEventListener("click", () => toggleChapterCompleted(chapter));
    }
    const fBm = document.getElementById("btn-footer-bookmark");
    if (fBm) {
      fBm.addEventListener("click", () => toggleChapterBookmark(book, chapter));
    }
  }

  // ==========================================================================
  // BLOCK TAP ACTION PILL, HIGHLIGHTS, NOTES & QUOTE BASKET
  // ==========================================================================
  function getSelectedBlockObj() {
    const ch = getCurrentChapter();
    if (!ch || !AppState.selectedBlockId) return null;
    return (ch.blocks || []).find((b) => b.id === AppState.selectedBlockId) || null;
  }

  function selectBlock(blockId) {
    if (AppState.selectedBlockId === blockId) {
      dismissBlockActionPill();
      return;
    }
    if (AppState.selectedBlockId) {
      const prevEl = document.getElementById(AppState.selectedBlockId);
      if (prevEl) prevEl.classList.remove("block-selected");
    }
    AppState.selectedBlockId = blockId;
    const el = document.getElementById(blockId);
    if (el) el.classList.add("block-selected");
    if (DOM.blockActionPill) DOM.blockActionPill.classList.add("open");
  }

  function dismissBlockActionPill() {
    if (AppState.selectedBlockId) {
      const prevEl = document.getElementById(AppState.selectedBlockId);
      if (prevEl) prevEl.classList.remove("block-selected");
    }
    AppState.selectedBlockId = null;
    if (DOM.blockActionPill) DOM.blockActionPill.classList.remove("open");
  }

  function initBlockInteractions() {
    if (!DOM.articleContainer) return;

    // Delegated tap inside article prose
    DOM.articleContainer.addEventListener("click", (e) => {
      // 1. Footnote pill click -> open Footnote Bottom Sheet
      const fnBtn = e.target.closest(".fn-ref");
      if (fnBtn) {
        e.stopPropagation();
        const fnId = parseInt(fnBtn.getAttribute("data-fn"), 10);
        openFootnoteSheet(fnId);
        return;
      }

      // 2. Inline personal note click -> open Note Editor
      const noteEl = e.target.closest("[data-edit-note]");
      if (noteEl) {
        e.stopPropagation();
        openNoteEditor(noteEl.getAttribute("data-edit-note"));
        return;
      }

      // 3. Respect manual text selection
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) return;

      // 4. Block tap -> show Quiet Block Action Pill
      const blk = e.target.closest(".prose-block");
      if (blk) {
        SoundFX.playClick();
        selectBlock(blk.getAttribute("data-block-id"));
      }
    });

    if (DOM.pillCloseBtn) {
      DOM.pillCloseBtn.addEventListener("click", () => {
        SoundFX.playClick();
        dismissBlockActionPill();
      });
    }

    if (DOM.pillCopyBtn) {
      DOM.pillCopyBtn.addEventListener("click", () => {
        const book = getCurrentBook();
        const ch = getCurrentChapter();
        const blk = getSelectedBlockObj();
        if (book && ch && blk) {
          copyToClipboard(formatBlockCitation(book, ch, blk), "Ruling copied with citation!");
          dismissBlockActionPill();
        }
      });
    }

    if (DOM.pillWaBtn) {
      DOM.pillWaBtn.addEventListener("click", () => {
        const book = getCurrentBook();
        const ch = getCurrentChapter();
        const blk = getSelectedBlockObj();
        if (book && ch && blk) {
          shareToWhatsApp(formatBlockCitation(book, ch, blk));
          dismissBlockActionPill();
        }
      });
    }

    if (DOM.pillBasketBtn) {
      DOM.pillBasketBtn.addEventListener("click", () => {
        const book = getCurrentBook();
        const ch = getCurrentChapter();
        const blk = getSelectedBlockObj();
        if (!book || !ch || !blk) return;
        const exists = AppState.basket.some((it) => it.id === blk.id);
        if (!exists) {
          AppState.basket.push({
            id: blk.id,
            bookId: book.id,
            bookTitle: book.title,
            chapterIndex: AppState.currentChapterIndex,
            chapterTitle: ch.title,
            label: blk.label || "",
            text: blk.text,
            type: blk.type
          });
          writeJSON(STORAGE_KEYS.BASKET, AppState.basket);
          updateStudyCounts();
          SoundFX.playChime();
          showToast(`Added to Quote Tray (${AppState.basket.length})`, "+");
        } else {
          showToast("Already in Quote Tray", "•");
        }
        dismissBlockActionPill();
      });
    }

    if (DOM.pillHighlightBtn) {
      DOM.pillHighlightBtn.addEventListener("click", () => {
        const blk = getSelectedBlockObj();
        if (!blk) return;
        SoundFX.playClick();
        const cur = AppState.highlights[blk.id] || "";
        const nextIdx = (HIGHLIGHT_CYCLE.indexOf(cur) + 1) % HIGHLIGHT_CYCLE.length;
        const next = HIGHLIGHT_CYCLE[nextIdx];
        if (next) {
          AppState.highlights[blk.id] = next;
          showToast(`Highlighted (${next})`, "✦");
        } else {
          delete AppState.highlights[blk.id];
          showToast("Highlight cleared", "✕");
        }
        writeJSON(STORAGE_KEYS.HIGHLIGHTS, AppState.highlights);
        updateBlockDomClass(blk.id, next);
        updateStudyCounts();
      });
    }

    if (DOM.pillNoteBtn) {
      DOM.pillNoteBtn.addEventListener("click", () => {
        const bid = AppState.selectedBlockId;
        dismissBlockActionPill();
        if (bid) openNoteEditor(bid);
      });
    }
  }

  function updateBlockDomClass(blockId, colorName) {
    const el = document.getElementById(blockId);
    if (!el) return;
    el.classList.remove("user-hl-amber", "user-hl-emerald", "user-hl-sky");
    if (colorName) el.classList.add(`user-hl-${colorName}`);
  }

  // ==========================================================================
  // FOOTNOTE SHEET
  // ==========================================================================
  function openFootnoteSheet(fnId) {
    const book = getCurrentBook();
    const ch = getCurrentChapter();
    if (!ch || !Array.isArray(ch.footnotes) || ch.footnotes.length === 0) return;
    const item = ch.footnotes.find((f) => f.id === fnId);
    if (!item) return;

    SoundFX.playClick();
    AppState.activeFnId = fnId;
    const mode = getActiveLangMode(book);
    if (DOM.fnSheetTitle) {
      DOM.fnSheetTitle.textContent = `Footnote [${item.label}] • ${item.pageRef || "Ref"}`;
    }
    if (DOM.fnSheetBody) {
      if (mode === "ur" && item.text_ur) {
        DOM.fnSheetBody.innerHTML = `<div class="fn-dual-ur" dir="rtl" lang="ur">${escapeHTML(item.text_ur)}</div>`;
      } else if (mode === "both" && item.text_ur && item.text) {
        DOM.fnSheetBody.innerHTML = `<div class="fn-dual-stack"><div class="fn-dual-ur" dir="rtl" lang="ur">${escapeHTML(item.text_ur)}</div><div class="fn-dual-ro">${escapeHTML(item.text)}</div></div>`;
      } else {
        DOM.fnSheetBody.textContent = item.text || item.text_ur || "";
      }
    }
    if (DOM.drawerOverlay) DOM.drawerOverlay.classList.add("open");
    if (DOM.fnSheet) DOM.fnSheet.classList.add("open");
    pushOverlayHistory("footnote");
  }

  function stepFootnote(delta) {
    const ch = getCurrentChapter();
    if (!ch || !Array.isArray(ch.footnotes) || !ch.footnotes.length) return;
    const idx = ch.footnotes.findIndex((f) => f.id === AppState.activeFnId);
    if (idx < 0) return;
    const nextIdx = Math.max(0, Math.min(ch.footnotes.length - 1, idx + delta));
    if (nextIdx !== idx) {
      openFootnoteSheet(ch.footnotes[nextIdx].id);
    }
  }

  // ==========================================================================
  // STUDY HUB (BOOKMARKS, HIGHLIGHTS/NOTES, QUOTE BASKET, JSON BACKUP)
  // ==========================================================================
  function isChapterBookmarked(chId) {
    return AppState.bookmarks.some((b) => b.id === chId);
  }

  function toggleChapterBookmark(book, chapter) {
    SoundFX.playClick();
    const idx = AppState.bookmarks.findIndex((b) => b.id === chapter.id);
    if (idx >= 0) {
      AppState.bookmarks.splice(idx, 1);
      showToast("Removed from Saved Chapters", "✕");
    } else {
      AppState.bookmarks.unshift({
        id: chapter.id,
        bookId: book.id,
        bookTitle: book.title,
        chapterIndex: AppState.currentChapterIndex,
        title: chapter.title,
        subtitle: chapter.subtitle || chapter.title_urdu || ""
      });
      showToast("Chapter Bookmarked", "★");
    }
    writeJSON(STORAGE_KEYS.BOOKMARKS, AppState.bookmarks);
    updateStudyCounts();
    renderStudyDrawer();
    renderCurrentArticle();
  }

  function toggleChapterCompleted(chapter) {
    SoundFX.playClick();
    if (AppState.completedChapters[chapter.id]) {
      delete AppState.completedChapters[chapter.id];
      showToast("Marked Unread", "•");
    } else {
      AppState.completedChapters[chapter.id] = true;
      SoundFX.playChime();
      showToast("Chapter Completed!", "✓");
    }
    writeJSON(STORAGE_KEYS.COMPLETED, AppState.completedChapters);
    renderCurrentArticle();
  }

  function updateStudyCounts() {
    const bmCount = AppState.bookmarks.length;
    const notesCount = Object.keys(AppState.notes).length + Object.keys(AppState.highlights).length;
    const basketCount = AppState.basket.length;
    const totalBadge = bmCount + basketCount;

    if (DOM.bookmarkBadge) {
      DOM.bookmarkBadge.textContent = totalBadge > 0 ? String(totalBadge) : "";
      DOM.bookmarkBadge.style.display = totalBadge > 0 ? "inline-block" : "none";
    }
    if (DOM.studyBmCount) DOM.studyBmCount.textContent = String(bmCount);
    if (DOM.studyNotesCount) DOM.studyNotesCount.textContent = String(notesCount);
    if (DOM.studyBasketCount) DOM.studyBasketCount.textContent = String(basketCount);
  }

  function renderStudyDrawer() {
    updateStudyCounts();

    // 1. Saved Bookmarks
    if (DOM.bookmarksList) {
      if (AppState.bookmarks.length === 0) {
        DOM.bookmarksList.innerHTML = `<div class="empty-state">No saved chapters yet.<br>Use the Chapter Menu (⋯) or footer button to bookmark any chapter.</div>`;
      } else {
        DOM.bookmarksList.innerHTML = AppState.bookmarks
          .map(
            (bm) => `
          <li class="drawer-list-item" data-bm-book="${escapeHTML(bm.bookId)}" data-bm-idx="${bm.chapterIndex}">
            <div style="flex: 1; min-width: 0;">
              <div class="item-title">${escapeHTML(bm.title)}</div>
              <div class="item-meta">${escapeHTML(bm.bookTitle)}</div>
            </div>
            <button type="button" class="mini-nav-btn delete-bm-btn" data-remove-bm="${escapeHTML(bm.id)}" aria-label="Remove Bookmark">✕</button>
          </li>`
          )
          .join("");

        DOM.bookmarksList.querySelectorAll(".drawer-list-item").forEach((li) => {
          li.addEventListener("click", (e) => {
            if (e.target.closest(".delete-bm-btn")) return;
            closeAllOverlays();
            switchToBook(li.getAttribute("data-bm-book"), parseInt(li.getAttribute("data-bm-idx"), 10) || 0);
          });
        });

        DOM.bookmarksList.querySelectorAll(".delete-bm-btn").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.getAttribute("data-remove-bm");
            AppState.bookmarks = AppState.bookmarks.filter((b) => b.id !== id);
            writeJSON(STORAGE_KEYS.BOOKMARKS, AppState.bookmarks);
            renderStudyDrawer();
            renderCurrentArticle();
          });
        });
      }
    }

    // 2. Highlights & Personal Notes
    if (DOM.notesList) {
      const noteKeys = new Set([...Object.keys(AppState.notes), ...Object.keys(AppState.highlights)]);
      if (noteKeys.size === 0) {
        DOM.notesList.innerHTML = `<div class="empty-state">No highlights or notes yet.<br>Tap any paragraph, Mas'ala, or Hadith while reading to highlight or write a note.</div>`;
      } else {
        const items = [];
        noteKeys.forEach((bid) => {
          const noteObj = AppState.notes[bid];
          const hl = AppState.highlights[bid];
          const loc = findBlockMeta(bid);
          if (!loc && !noteObj) return;
          const bTitle = loc ? loc.book.title : noteObj.bookTitle;
          const cTitle = loc ? loc.chapter.title : noteObj.chapterTitle;
          const preview = loc ? loc.block.text.slice(0, 95) : (noteObj.preview || "");
          items.push({
            bid,
            bookId: loc ? loc.book.id : noteObj.bookId,
            chIdx: loc ? loc.chapterIndex : noteObj.chapterIndex,
            bTitle,
            cTitle,
            hl,
            noteText: noteObj ? noteObj.text : "",
            preview
          });
        });

        DOM.notesList.innerHTML = items
          .map(
            (it) => `
          <li class="drawer-list-item" data-jump-book="${escapeHTML(it.bookId)}" data-jump-ch="${it.chIdx}" data-jump-blk="${escapeHTML(it.bid)}">
            <div style="flex: 1; min-width: 0;">
              <div class="item-title">${escapeHTML(it.cTitle)}</div>
              ${it.noteText ? `<div class="item-meta" style="color: var(--accent-light);">Note: ${escapeHTML(it.noteText)}</div>` : ""}
              <div class="item-meta">${it.hl ? `[${escapeHTML(it.hl)}] ` : ""}${escapeHTML(it.preview)}…</div>
            </div>
          </li>`
          )
          .join("");

        DOM.notesList.querySelectorAll("[data-jump-blk]").forEach((li) => {
          li.addEventListener("click", () => {
            closeAllOverlays();
            switchToBook(
              li.getAttribute("data-jump-book"),
              parseInt(li.getAttribute("data-jump-ch"), 10) || 0,
              li.getAttribute("data-jump-blk")
            );
          });
        });
      }
    }

    // 3. Multi-Quote Basket
    if (DOM.basketList && DOM.basketActionsBar) {
      if (AppState.basket.length === 0) {
        DOM.basketActionsBar.style.display = "none";
        DOM.basketList.innerHTML = `<div class="empty-state">Quote Tray is empty.<br>Tap any Mas'ala or Hadith and choose "+ Tray" to combine multiple rulings into one WhatsApp post.</div>`;
      } else {
        DOM.basketActionsBar.style.display = "flex";
        DOM.basketList.innerHTML = AppState.basket
          .map(
            (it, idx) => `
          <li class="drawer-list-item">
            <div style="flex: 1; min-width: 0;">
              <div class="item-title">${idx + 1}. ${escapeHTML(it.label || it.chapterTitle)}</div>
              <div class="item-meta">${escapeHTML((it.text || "").slice(0, 100))}…</div>
            </div>
            <button type="button" class="mini-nav-btn remove-basket-btn" data-remove-tray="${escapeHTML(it.id)}" aria-label="Remove">✕</button>
          </li>`
          )
          .join("");

        DOM.basketList.querySelectorAll(".remove-basket-btn").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.getAttribute("data-remove-tray");
            AppState.basket = AppState.basket.filter((b) => b.id !== id);
            writeJSON(STORAGE_KEYS.BASKET, AppState.basket);
            renderStudyDrawer();
          });
        });
      }
    }
  }

  function findBlockMeta(blockId) {
    const books = getLibrary().books || [];
    for (let bi = 0; bi < books.length; bi++) {
      const book = books[bi];
      for (let ci = 0; ci < (book.chapters || []).length; ci++) {
        const chapter = book.chapters[ci];
        const block = (chapter.blocks || []).find((b) => b.id === blockId);
        if (block) return { book, chapter, chapterIndex: ci, block };
      }
    }
    return null;
  }

  function formatBasketForWhatsApp() {
    if (!AppState.basket.length) return "";
    let out = `*Roman Urdu Islamic Library — Selected Rulings*\n==============================\n\n`;
    AppState.basket.forEach((it, idx) => {
      out += `*${idx + 1}. ${it.label ? it.label + " — " : ""}${it.chapterTitle}*\n`;
      out += `${it.text}\n`;
      out += `_(${it.bookTitle})_\n\n`;
    });
    out += `==============================\n🔗 https://hamidgazi.github.io/app-portal/07-Roman-Project/`;
    return out;
  }

  // Note Modal Editor
  let editingNoteBlockId = null;
  function openNoteEditor(blockId) {
    const loc = findBlockMeta(blockId);
    if (!loc) return;
    editingNoteBlockId = blockId;
    if (DOM.notePreview) DOM.notePreview.textContent = (loc.block.text || "").slice(0, 160);
    if (DOM.noteTextarea) DOM.noteTextarea.value = AppState.notes[blockId] ? AppState.notes[blockId].text : "";
    if (DOM.noteModal) DOM.noteModal.classList.add("open");
    if (DOM.noteTextarea) setTimeout(() => DOM.noteTextarea.focus(), 80);
    pushOverlayHistory("note");
  }

  // ==========================================================================
  // TOC & IN-CHAPTER OUTLINE DRAWER
  // ==========================================================================
  function renderTOCDrawers() {
    const book = getCurrentBook();
    const ch = getCurrentChapter();
    if (!book) return;

    if (DOM.tocBookTitle) DOM.tocBookTitle.textContent = book.title;
    if (DOM.tocChCount) DOM.tocChCount.textContent = String(book.chapters.length);
    const outline = ch && Array.isArray(ch.outline) ? ch.outline : [];
    if (DOM.tocOutlineCount) DOM.tocOutlineCount.textContent = String(outline.length);

    if (DOM.tocList) {
      DOM.tocList.innerHTML = book.chapters
        .map((c, idx) => {
          const isCur = idx === AppState.currentChapterIndex;
          const isDone = !!AppState.completedChapters[c.id];
          return `
          <li class="drawer-list-item toc-item ${isCur ? "active" : ""}" data-ch-idx="${idx}">
            <div style="flex: 1; min-width: 0;">
              <div class="item-title">${escapeHTML(c.title)}</div>
              ${c.title_urdu ? `<div class="item-meta" style="direction: rtl; font-family: var(--font-nastaliq); font-size: 1rem;">${escapeHTML(c.title_urdu)}</div>` : ""}
              <div class="item-meta">${c.readingMinutes || 1} min${c.masailCount ? ` • ${c.masailCount} Masail` : ""}${c.hadeesCount ? ` • ${c.hadeesCount} Ahadith` : ""}</div>
            </div>
            ${isDone ? `<span class="ch-done-pill">✓</span>` : `<span style="color: var(--text-tertiary);">›</span>`}
          </li>`;
        })
        .join("");

      DOM.tocList.querySelectorAll(".toc-item").forEach((li) => {
        li.addEventListener("click", () => {
          SoundFX.playClick();
          const idx = parseInt(li.getAttribute("data-ch-idx"), 10) || 0;
          closeAllOverlays();
          goToChapter(idx);
        });
      });
    }

    if (DOM.tocOutlineList) {
      if (outline.length === 0) {
        DOM.tocOutlineList.innerHTML = `<div class="empty-state">No numbered Masail, Ahadith, or subheadings in this chapter.</div>`;
      } else {
        DOM.tocOutlineList.innerHTML = outline
          .map(
            (o) => {
              const mode = getActiveLangMode(book);
              const showUr = Boolean(o.label_ur && (mode === "ur" || mode === "both"));
              const showRo = mode !== "ur" || !o.label_ur;
              return `
          <li class="drawer-list-item outline-item" data-outline-id="${escapeHTML(o.id)}">
            <div style="flex: 1; min-width: 0;">
              ${showRo ? `<div class="item-title">${escapeHTML(o.label)}</div>` : ""}
              ${showUr ? `<div class="item-title" style="direction: rtl; text-align: right; font-family: var(--font-urdu-body);">${escapeHTML(o.label_ur)}</div>` : ""}
              <div class="item-meta" style="text-transform: uppercase;">${escapeHTML(o.type)}</div>
            </div>
            <span style="color: var(--accent-light);">↓</span>
          </li>`;
            }
          )
          .join("");

        DOM.tocOutlineList.querySelectorAll(".outline-item").forEach((li) => {
          li.addEventListener("click", () => {
            SoundFX.playClick();
            const bid = li.getAttribute("data-outline-id");
            closeAllOverlays();
            scrollToBlockAndFlash(bid);
          });
        });
      }
    }
  }

  function setTocTab(tabName) {
    document.querySelectorAll("[data-toc-tab]").forEach((btn) => {
      const act = btn.getAttribute("data-toc-tab") === tabName;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-selected", act ? "true" : "false");
    });
    if (DOM.tocList) DOM.tocList.style.display = tabName === "chapters" ? "flex" : "none";
    if (DOM.tocOutlineList) DOM.tocOutlineList.style.display = tabName === "outline" ? "flex" : "none";
    if (DOM.tocFilterInput) {
      DOM.tocFilterInput.value = "";
      filterActiveTocList("");
    }
  }

  function filterActiveTocList(q) {
    const filter = q.toLowerCase();
    [DOM.tocList, DOM.tocOutlineList].forEach((listEl) => {
      if (!listEl || listEl.style.display === "none") return;
      listEl.querySelectorAll(".drawer-list-item").forEach((li) => {
        li.style.display = li.textContent.toLowerCase().includes(filter) ? "flex" : "none";
      });
    });
  }

  // ==========================================================================
  // PHONETIC SEARCH STUDIO & IN-CHAPTER FIND
  // ==========================================================================
  function renderSearchStudioEmpty() {
    if (!DOM.searchDeckBody || !DOM.searchDeckTitle) return;
    DOM.searchDeckTitle.textContent = "Phonetic Roman-Urdu Search";
    DOM.searchDeckBody.innerHTML = `
      <div style="padding: 8px 2px;">
        <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">Popular Topics</div>
        <div class="search-suggestions-grid">
          ${SUGGESTED_TOPICS.map((t) => `<button type="button" class="suggest-pill" data-suggest="${escapeHTML(t)}">${escapeHTML(t)}</button>`).join("")}
        </div>
      </div>`;

    DOM.searchDeckBody.querySelectorAll(".suggest-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        const q = btn.getAttribute("data-suggest");
        if (DOM.searchStudioInput) DOM.searchStudioInput.value = q;
        if (DOM.searchStudioClear) DOM.searchStudioClear.style.display = "inline-flex";
        executePhoneticSearch(q);
      });
    });
  }

  function executePhoneticSearch(query) {
    AppState.searchQuery = (query || "").trim();
    if (AppState.searchQuery.length < 2) {
      renderSearchStudioEmpty();
      return;
    }

    const results = window.RomanSearchEngine
      ? window.RomanSearchEngine.search(AppState.searchQuery, {
          bookId: AppState.searchBook,
          blockType: AppState.searchType,
          preferUrdu: AppState.langMode === "ur",
          limit: 40
        })
      : [];

    if (!DOM.searchDeckBody || !DOM.searchDeckTitle) return;
    DOM.searchDeckTitle.textContent = `${results.length} Chapters Matched "${AppState.searchQuery}"`;

    if (results.length === 0) {
      DOM.searchDeckBody.innerHTML = `
        <div class="empty-state">
          <div style="font-weight: 700; margin-bottom: 6px;">No rulings matched "${escapeHTML(AppState.searchQuery)}"</div>
          <small>Try switching Book filter to "All Books" or searching a simpler keyword.</small>
        </div>`;
      return;
    }

    DOM.searchDeckBody.innerHTML = results
      .map(
        (res) => `
      <div class="search-result-card" data-book-id="${escapeHTML(res.bookId)}" data-ch-idx="${res.chapterIndex}" data-blk-id="${escapeHTML(res.bestBlockId)}">
        <div class="search-result-badge-row">
          <span class="search-result-book">${escapeHTML(res.bookTitle)}</span>
          <span class="search-match-badge">${res.matchCount} ${res.matchCount === 1 ? "match" : "matches"}${res.bestBlockLabel ? ` • ${escapeHTML(res.bestBlockLabel)}` : ""}</span>
        </div>
        <div class="search-result-chapter" ${res.useUrduSnippet && res.chapterTitleUr ? 'dir="rtl" style="font-family: var(--font-urdu-body);"' : ""}>${res.titleHtml}</div>
        <div class="search-result-snippet" ${res.useUrduSnippet ? 'dir="rtl" style="font-family: var(--font-urdu-body); line-height: 2.0;"' : ""}>${res.snippetHtml}</div>
      </div>`
      )
      .join("");

    DOM.searchDeckBody.querySelectorAll(".search-result-card").forEach((card) => {
      card.addEventListener("click", () => {
        SoundFX.playClick();
        const bId = card.getAttribute("data-book-id");
        const chIdx = parseInt(card.getAttribute("data-ch-idx"), 10) || 0;
        const blkId = card.getAttribute("data-blk-id");
        closeAllOverlays();
        switchToBook(bId, chIdx, blkId);
      });
    });
  }

  function runInChapterFind(query) {
    if (!DOM.articleContainer) return;
    // Restore clean chapter markup first by clearing previous inline highlights
    DOM.articleContainer.querySelectorAll("mark.inline-find-hit").forEach((m) => {
      const parent = m.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(m.textContent), m);
        parent.normalize();
      }
    });

    AppState.findMatches = [];
    AppState.findCursor = -1;

    const q = (query || "").trim();
    if (q.length < 2) {
      if (DOM.chapterFindCount) DOM.chapterFindCount.textContent = "0 / 0";
      return;
    }

    const proseRoot = DOM.articleContainer.querySelector(".article-prose");
    if (!proseRoot) return;

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escaped, "gi");

    const walker = document.createTreeWalker(proseRoot, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentNode && !node.parentNode.closest(".fn-ref") && node.nodeValue.trim()) {
        textNodes.push(node);
      }
    }

    textNodes.forEach((tn) => {
      const txt = tn.nodeValue;
      if (!re.test(txt)) return;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      let match;
      while ((match = re.exec(txt))) {
        if (match.index > last) frag.appendChild(document.createTextNode(txt.slice(last, match.index)));
        const mk = document.createElement("mark");
        mk.className = "inline-find-hit";
        mk.textContent = match[0];
        frag.appendChild(mk);
        AppState.findMatches.push(mk);
        last = match.index + match[0].length;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      tn.parentNode.replaceChild(frag, tn);
    });

    if (AppState.findMatches.length > 0) {
      stepInChapterFind(1);
    } else if (DOM.chapterFindCount) {
      DOM.chapterFindCount.textContent = "0 / 0";
    }
  }

  function stepInChapterFind(delta) {
    if (!AppState.findMatches.length) return;
    if (AppState.findCursor < 0) {
      AppState.findCursor = 0;
    } else {
      AppState.findCursor = (AppState.findCursor + delta + AppState.findMatches.length) % AppState.findMatches.length;
    }
    const target = AppState.findMatches[AppState.findCursor];
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 115;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
    if (DOM.chapterFindCount) {
      DOM.chapterFindCount.textContent = `${AppState.findCursor + 1} / ${AppState.findMatches.length}`;
    }
  }

  // ==========================================================================
  // NAVIGATION, OVERLAYS & DEEP LINKING
  // ==========================================================================
  function pushOverlayHistory(name) {
    try {
      history.pushState({ overlay: name }, "");
    } catch (e) {}
  }

  function closeAllOverlays() {
    if (DOM.drawerOverlay) DOM.drawerOverlay.classList.remove("open");
    if (DOM.tocDrawer) DOM.tocDrawer.classList.remove("open");
    if (DOM.studyDrawer) DOM.studyDrawer.classList.remove("open");
    if (DOM.searchDeckOverlay) DOM.searchDeckOverlay.classList.remove("open");
    if (DOM.fnSheet) DOM.fnSheet.classList.remove("open");
    if (DOM.chapterMenuSheet) DOM.chapterMenuSheet.classList.remove("open");
    if (DOM.settingsModal) DOM.settingsModal.classList.remove("open");
    if (DOM.noteModal) DOM.noteModal.classList.remove("open");
  }

  function openSearchStudio(initialQuery = "") {
    closeAllOverlays();
    if (DOM.searchDeckOverlay) DOM.searchDeckOverlay.classList.add("open");
    if (DOM.searchStudioInput) {
      if (initialQuery) DOM.searchStudioInput.value = initialQuery;
      setTimeout(() => DOM.searchStudioInput.focus({ preventScroll: true }), 80);
    }
    if (initialQuery && initialQuery.trim().length >= 2) {
      executePhoneticSearch(initialQuery);
    } else if (!AppState.searchQuery) {
      renderSearchStudioEmpty();
    }
    pushOverlayHistory("search");
  }

  function updateHashUrl(bookId, chapterId, blockId = "") {
    try {
      const hash = `#${bookId}/${chapterId}${blockId ? "#" + blockId : ""}`;
      if (window.location.hash !== hash) {
        history.replaceState(null, "", hash);
      }
    } catch (e) {}
  }

  function switchToBook(bookId, chapterIndex = 0, targetBlockId = null) {
    const book = getBookById(bookId);
    if (!book) return;
    AppState.currentBookId = book.id;
    AppState.currentChapterIndex = Math.max(0, Math.min(chapterIndex, (book.chapters || []).length - 1));
    AppState.chapterFilter = "all";
    AppState.findMatches = [];
    AppState.findCursor = -1;
    if (DOM.chapterFindCount) DOM.chapterFindCount.textContent = "0 / 0";
    dismissBlockActionPill();

    document.body.setAttribute("data-current-book", book.id);
    if (DOM.bookTabsContainer) {
      DOM.bookTabsContainer.querySelectorAll(".book-tab").forEach((tab) => {
        const act = tab.getAttribute("data-book-id") === book.id;
        tab.classList.toggle("active", act);
        tab.setAttribute("aria-selected", act ? "true" : "false");
      });
    }

    const ch = getCurrentChapter();
    if (ch) updateHashUrl(book.id, ch.id, targetBlockId || "");
    saveProgress(targetBlockId || "");
    renderCurrentArticle(targetBlockId);

    if (!targetBlockId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function goToChapter(index, targetBlockId = null) {
    const book = getCurrentBook();
    if (!book || !book.chapters) return;
    AppState.currentChapterIndex = Math.max(0, Math.min(index, book.chapters.length - 1));
    AppState.chapterFilter = "all";
    AppState.findMatches = [];
    AppState.findCursor = -1;
    if (DOM.chapterFindCount) DOM.chapterFindCount.textContent = "0 / 0";
    dismissBlockActionPill();
    const ch = getCurrentChapter();
    if (ch) updateHashUrl(book.id, ch.id, targetBlockId || "");
    saveProgress(targetBlockId || "");
    renderCurrentArticle(targetBlockId);
    if (!targetBlockId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function updateChapterMenuState() {
    const ch = getCurrentChapter();
    if (!ch) return;
    const isBm = isChapterBookmarked(ch.id);
    const isDone = !!AppState.completedChapters[ch.id];
    if (DOM.readingBookmarkBtn) DOM.readingBookmarkBtn.classList.toggle("active-state", isBm);
    if (DOM.readingBookmarkLbl) DOM.readingBookmarkLbl.textContent = isBm ? "Bookmarked" : "Bookmark";
    if (DOM.sheetReadBtn) DOM.sheetReadBtn.classList.toggle("active-state", isDone);
    if (DOM.sheetReadLbl) DOM.sheetReadLbl.textContent = isDone ? "Completed ✓" : "Mark Complete";
  }

  function applyHashRouteIfPresent() {
    const h = (window.location.hash || "").replace(/^#/, "");
    if (!h) return false;
    const parts = h.split("#");
    const pathParts = parts[0].split("/");
    const bId = pathParts[0];
    const chId = pathParts[1];
    const blkId = parts[1] || null;

    const book = (getLibrary().books || []).find((b) => b.id === bId);
    if (!book) return false;
    const chIdx = chId ? book.chapters.findIndex((c) => c.id === chId) : 0;
    switchToBook(book.id, chIdx >= 0 ? chIdx : 0, blkId);
    return true;
  }

  function initNavigation() {
    // Hero Book Tabs
    if (DOM.bookTabsContainer) {
      DOM.bookTabsContainer.querySelectorAll(".book-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          SoundFX.playClick();
          switchToBook(tab.getAttribute("data-book-id"), 0);
        });
      });
    }

    // Resume Strip
    if (DOM.resumeStrip) {
      DOM.resumeStrip.addEventListener("click", () => {
        SoundFX.playClick();
        const book = getCurrentBook();
        const prog = book && AppState.progressByBook[book.id];
        if (prog) goToChapter(prog.chIdx || 0, prog.blockId || null);
      });
    }

    // Header Title -> Open TOC / Outline Drawer
    if (DOM.readingTocJump) {
      DOM.readingTocJump.addEventListener("click", (e) => {
        if (e.target.closest("#btn-brand-home")) return;
        SoundFX.playClick();
        closeAllOverlays();
        setTocTab("chapters");
        if (DOM.drawerOverlay) DOM.drawerOverlay.classList.add("open");
        if (DOM.tocDrawer) DOM.tocDrawer.classList.add("open");
        pushOverlayHistory("toc");
      });
    }

    if (DOM.brandHomeBtn) {
      DOM.brandHomeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        SoundFX.playClick();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Dock Indicator -> Open In-Chapter Outline if available, else Chapters
    if (DOM.dockIndicator) {
      DOM.dockIndicator.addEventListener("click", () => {
        SoundFX.playClick();
        const ch = getCurrentChapter();
        const hasOutline = ch && ch.outline && ch.outline.length > 0;
        closeAllOverlays();
        setTocTab(hasOutline ? "outline" : "chapters");
        if (DOM.drawerOverlay) DOM.drawerOverlay.classList.add("open");
        if (DOM.tocDrawer) DOM.tocDrawer.classList.add("open");
        pushOverlayHistory("toc");
      });
    }

    if (DOM.dockPrevBtn) {
      DOM.dockPrevBtn.addEventListener("click", () => {
        SoundFX.playClick();
        if (AppState.currentChapterIndex > 0) goToChapter(AppState.currentChapterIndex - 1);
      });
    }

    if (DOM.dockNextBtn) {
      DOM.dockNextBtn.addEventListener("click", () => {
        SoundFX.playClick();
        const book = getCurrentBook();
        if (book && AppState.currentChapterIndex < book.chapters.length - 1) {
          goToChapter(AppState.currentChapterIndex + 1);
        }
      });
    }

    if (DOM.dockCopyBtn) {
      DOM.dockCopyBtn.addEventListener("click", () => {
        SoundFX.playClick();
        if (AppState.basket.length > 0) {
          closeAllOverlays();
          setStudyTab("basket");
          renderStudyDrawer();
          if (DOM.drawerOverlay) DOM.drawerOverlay.classList.add("open");
          if (DOM.studyDrawer) DOM.studyDrawer.classList.add("open");
          pushOverlayHistory("study");
        } else {
          const book = getCurrentBook();
          const ch = getCurrentChapter();
          if (book && ch) copyToClipboard(formatChapterForWhatsApp(book, ch), "Full chapter copied!");
        }
      });
    }

    // Top Header Right Buttons
    if (DOM.headerLangCycleBtn) {
      DOM.headerLangCycleBtn.addEventListener("click", () => {
        SoundFX.playClick();
        const order = ["ro", "ur", "both"];
        const next = order[(order.indexOf(AppState.langMode) + 1) % order.length];
        setLangMode(next, true);
        const label = next === "ur" ? "Urdu Script (اُردو)" : next === "both" ? "Both (Urdu + Roman)" : "Roman Urdu";
        showToast(`Language: ${label}`, "Aa");
      });
    }

    if (DOM.readingSearchBtn) {
      DOM.readingSearchBtn.addEventListener("click", () => {
        SoundFX.playClick();
        openSearchStudio();
      });
    }

    if (DOM.settingsToggleBtn) {
      DOM.settingsToggleBtn.addEventListener("click", () => {
        SoundFX.playClick();
        closeAllOverlays();
        if (DOM.settingsModal) DOM.settingsModal.classList.add("open");
        pushOverlayHistory("settings");
      });
    }

    if (DOM.bookmarkToggleBtn) {
      DOM.bookmarkToggleBtn.addEventListener("click", () => {
        SoundFX.playClick();
        closeAllOverlays();
        renderStudyDrawer();
        if (DOM.drawerOverlay) DOM.drawerOverlay.classList.add("open");
        if (DOM.studyDrawer) DOM.studyDrawer.classList.add("open");
        pushOverlayHistory("study");
      });
    }

    if (DOM.readingActionsMenuBtn) {
      DOM.readingActionsMenuBtn.addEventListener("click", () => {
        SoundFX.playClick();
        closeAllOverlays();
        updateChapterMenuState();
        if (DOM.drawerOverlay) DOM.drawerOverlay.classList.add("open");
        if (DOM.chapterMenuSheet) DOM.chapterMenuSheet.classList.add("open");
        pushOverlayHistory("menu");
      });
    }

    // Chapter Actions Sheet Tiles
    if (DOM.readingCopyBtn) {
      DOM.readingCopyBtn.addEventListener("click", () => {
        const book = getCurrentBook();
        const ch = getCurrentChapter();
        closeAllOverlays();
        if (book && ch) copyToClipboard(formatChapterForWhatsApp(book, ch), "Full chapter copied!");
      });
    }
    if (DOM.readingShareBtn) {
      DOM.readingShareBtn.addEventListener("click", () => {
        const book = getCurrentBook();
        const ch = getCurrentChapter();
        closeAllOverlays();
        if (book && ch) shareToWhatsApp(formatChapterForWhatsApp(book, ch));
      });
    }
    if (DOM.readingBookmarkBtn) {
      DOM.readingBookmarkBtn.addEventListener("click", () => {
        const book = getCurrentBook();
        const ch = getCurrentChapter();
        if (book && ch) toggleChapterBookmark(book, ch);
      });
    }
    if (DOM.sheetReadBtn) {
      DOM.sheetReadBtn.addEventListener("click", () => {
        const ch = getCurrentChapter();
        if (ch) toggleChapterCompleted(ch);
      });
    }
    if (DOM.sheetFindBtn) {
      DOM.sheetFindBtn.addEventListener("click", () => {
        SoundFX.playClick();
        closeAllOverlays();
        if (DOM.chapterFindBar) DOM.chapterFindBar.classList.add("open");
        if (DOM.chapterFindInput) setTimeout(() => DOM.chapterFindInput.focus(), 60);
      });
    }
    if (DOM.sheetZenBtn) {
      DOM.sheetZenBtn.addEventListener("click", () => {
        SoundFX.playClick();
        closeAllOverlays();
        document.body.classList.add("zen-mode");
        AppState.zenMode = true;
      });
    }
    if (DOM.exitZenBtn) {
      DOM.exitZenBtn.addEventListener("click", () => {
        SoundFX.playClick();
        document.body.classList.remove("zen-mode");
        AppState.zenMode = false;
      });
    }

    // Drawers & Modals Close Handlers
    document.querySelectorAll(".drawer-close-btn, .modal-close-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        closeAllOverlays();
      });
    });
    if (DOM.drawerOverlay) DOM.drawerOverlay.addEventListener("click", closeAllOverlays);
    if (DOM.settingsModal) DOM.settingsModal.addEventListener("click", (e) => { if (e.target === DOM.settingsModal) closeAllOverlays(); });
    if (DOM.noteModal) DOM.noteModal.addEventListener("click", (e) => { if (e.target === DOM.noteModal) closeAllOverlays(); });
    if (DOM.searchDeckOverlay) DOM.searchDeckOverlay.addEventListener("click", (e) => { if (e.target === DOM.searchDeckOverlay) closeAllOverlays(); });
    if (DOM.searchDeckCloseBtn) DOM.searchDeckCloseBtn.addEventListener("click", () => { SoundFX.playClick(); closeAllOverlays(); });
    if (DOM.closeChapterMenuBtn) DOM.closeChapterMenuBtn.addEventListener("click", closeAllOverlays);
    if (DOM.closeFnBtn) DOM.closeFnBtn.addEventListener("click", closeAllOverlays);
    if (DOM.prevFnBtn) DOM.prevFnBtn.addEventListener("click", () => stepFootnote(-1));
    if (DOM.nextFnBtn) DOM.nextFnBtn.addEventListener("click", () => stepFootnote(1));

    // TOC Tabs & Filter
    document.querySelectorAll("[data-toc-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        setTocTab(btn.getAttribute("data-toc-tab"));
      });
    });
    if (DOM.tocFilterInput) {
      DOM.tocFilterInput.addEventListener("input", function () {
        filterActiveTocList(this.value.trim());
      });
    }

    // Study Hub Tabs
    document.querySelectorAll("[data-study-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playClick();
        setStudyTab(btn.getAttribute("data-study-tab"));
      });
    });

    // Quote Basket Actions
    if (DOM.basketCopyBtn) {
      DOM.basketCopyBtn.addEventListener("click", () => copyToClipboard(formatBasketForWhatsApp(), "Quote Tray copied!"));
    }
    if (DOM.basketWaBtn) {
      DOM.basketWaBtn.addEventListener("click", () => shareToWhatsApp(formatBasketForWhatsApp()));
    }
    if (DOM.basketClearBtn) {
      DOM.basketClearBtn.addEventListener("click", () => {
        SoundFX.playClick();
        AppState.basket = [];
        writeJSON(STORAGE_KEYS.BASKET, []);
        renderStudyDrawer();
        showToast("Quote Tray cleared", "✕");
      });
    }

    // JSON Backup Export / Import
    if (DOM.exportBackupBtn) {
      DOM.exportBackupBtn.addEventListener("click", () => {
        SoundFX.playClick();
        const payload = {
          version: "2.0",
          exportedAt: new Date().toISOString(),
          bookmarks: AppState.bookmarks,
          highlights: AppState.highlights,
          notes: AppState.notes,
          completedChapters: AppState.completedChapters,
          basket: AppState.basket,
          progressByBook: AppState.progressByBook
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `roman_islamic_library_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Study backup exported!", "✓");
      });
    }
    if (DOM.importBackupBtn && DOM.importBackupInput) {
      DOM.importBackupBtn.addEventListener("click", () => DOM.importBackupInput.click());
      DOM.importBackupInput.addEventListener("change", function () {
        const file = this.files && this.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            if (Array.isArray(parsed.bookmarks)) AppState.bookmarks = parsed.bookmarks;
            if (parsed.highlights) AppState.highlights = parsed.highlights;
            if (parsed.notes) AppState.notes = parsed.notes;
            if (parsed.completedChapters) AppState.completedChapters = parsed.completedChapters;
            if (Array.isArray(parsed.basket)) AppState.basket = parsed.basket;
            if (parsed.progressByBook) AppState.progressByBook = parsed.progressByBook;
            writeJSON(STORAGE_KEYS.BOOKMARKS, AppState.bookmarks);
            writeJSON(STORAGE_KEYS.HIGHLIGHTS, AppState.highlights);
            writeJSON(STORAGE_KEYS.NOTES, AppState.notes);
            writeJSON(STORAGE_KEYS.COMPLETED, AppState.completedChapters);
            writeJSON(STORAGE_KEYS.BASKET, AppState.basket);
            writeJSON(STORAGE_KEYS.PROGRESS, AppState.progressByBook);
            renderStudyDrawer();
            renderCurrentArticle();
            showToast("Backup restored cleanly!", "✓");
          } catch (err) {
            showToast("Invalid JSON backup file", "!");
          }
        };
        reader.readAsText(file);
        this.value = "";
      });
    }

    // Note Modal Save / Delete
    if (DOM.saveNoteBtn) {
      DOM.saveNoteBtn.addEventListener("click", () => {
        if (!editingNoteBlockId) return;
        const txt = (DOM.noteTextarea ? DOM.noteTextarea.value : "").trim();
        const loc = findBlockMeta(editingNoteBlockId);
        if (txt && loc) {
          AppState.notes[editingNoteBlockId] = {
            text: txt,
            bookId: loc.book.id,
            bookTitle: loc.book.title,
            chapterIndex: loc.chapterIndex,
            chapterTitle: loc.chapter.title,
            preview: (loc.block.text || "").slice(0, 100),
            updatedAt: Date.now()
          };
          showToast("Study note saved", "✓");
        } else {
          delete AppState.notes[editingNoteBlockId];
          showToast("Study note removed", "✕");
        }
        writeJSON(STORAGE_KEYS.NOTES, AppState.notes);
        closeAllOverlays();
        renderCurrentArticle();
      });
    }
    if (DOM.deleteNoteBtn) {
      DOM.deleteNoteBtn.addEventListener("click", () => {
        if (!editingNoteBlockId) return;
        delete AppState.notes[editingNoteBlockId];
        writeJSON(STORAGE_KEYS.NOTES, AppState.notes);
        closeAllOverlays();
        renderCurrentArticle();
        showToast("Study note deleted", "✕");
      });
    }

    // Back-to-top FAB
    if (DOM.fabTop) {
      DOM.fabTop.addEventListener("click", () => {
        SoundFX.playClick();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Escape key & Android Hardware Back Stack
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (AppState.zenMode) {
          document.body.classList.remove("zen-mode");
          AppState.zenMode = false;
        }
        closeAllOverlays();
        dismissBlockActionPill();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearchStudio();
      }
    });

    window.addEventListener("popstate", () => {
      const anyOpen =
        (DOM.searchDeckOverlay && DOM.searchDeckOverlay.classList.contains("open")) ||
        (DOM.tocDrawer && DOM.tocDrawer.classList.contains("open")) ||
        (DOM.studyDrawer && DOM.studyDrawer.classList.contains("open")) ||
        (DOM.fnSheet && DOM.fnSheet.classList.contains("open")) ||
        (DOM.chapterMenuSheet && DOM.chapterMenuSheet.classList.contains("open")) ||
        (DOM.settingsModal && DOM.settingsModal.classList.contains("open")) ||
        (DOM.noteModal && DOM.noteModal.classList.contains("open"));

      if (anyOpen) {
        closeAllOverlays();
      } else {
        applyHashRouteIfPresent();
      }
    });

    // Constant-Height Sticky Header Scroll Progress + Throttled Resume Block Tracking
    let rafPending = false;
    let progressSaveTimer = null;

    window.addEventListener(
      "scroll",
      () => {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            rafPending = false;
            const y = window.scrollY || window.pageYOffset;
            const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.min(100, Math.max(0, (y / docHeight) * 100));

            if (DOM.appHeader) DOM.appHeader.classList.toggle("scrolled", y > 40);
            if (DOM.fabTop) DOM.fabTop.classList.toggle("visible", y > 320);
            if (DOM.readingProgressFill) DOM.readingProgressFill.style.width = `${pct.toFixed(1)}%`;
          });
        }

        if (progressSaveTimer) clearTimeout(progressSaveTimer);
        progressSaveTimer = setTimeout(() => {
          const blocks = document.querySelectorAll("#article-viewport .prose-block");
          let topBlockId = "";
          for (let i = 0; i < blocks.length; i++) {
            if (blocks[i].getBoundingClientRect().top >= 48) {
              topBlockId = blocks[i].getAttribute("data-block-id");
              break;
            }
          }
          saveProgress(topBlockId);
        }, 450);
      },
      { passive: true }
    );
  }

  function setStudyTab(tabName) {
    document.querySelectorAll("[data-study-tab]").forEach((btn) => {
      const act = btn.getAttribute("data-study-tab") === tabName;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-selected", act ? "true" : "false");
    });
    if (DOM.bookmarksList) DOM.bookmarksList.style.display = tabName === "bookmarks" ? "flex" : "none";
    if (DOM.notesList) DOM.notesList.style.display = tabName === "notes" ? "flex" : "none";
    if (DOM.basketPanel) DOM.basketPanel.style.display = tabName === "basket" ? "block" : "none";
  }

  // ==========================================================================
  // SEARCH ENGINE CONTROLLER INITIALIZATION
  // ==========================================================================
  function initSearchController() {
    if (window.RomanSearchEngine) {
      window.RomanSearchEngine.build(getLibrary());
    }

    let searchDebounce = null;

    if (DOM.searchInput) {
      DOM.searchInput.addEventListener("focus", () => {
        if (!DOM.searchDeckOverlay.classList.contains("open")) {
          openSearchStudio(DOM.searchInput.value);
        }
      });
      DOM.searchInput.addEventListener("input", function () {
        const val = this.value;
        if (DOM.searchClearBtn) DOM.searchClearBtn.classList.toggle("visible", val.length > 0);
        if (DOM.searchStudioInput) DOM.searchStudioInput.value = val;
        if (val.trim().length >= 2) openSearchStudio(val);
      });
    }

    if (DOM.searchClearBtn) {
      DOM.searchClearBtn.addEventListener("click", () => {
        SoundFX.playClick();
        DOM.searchInput.value = "";
        DOM.searchClearBtn.classList.remove("visible");
      });
    }

    if (DOM.searchStudioInput) {
      DOM.searchStudioInput.addEventListener("input", function () {
        const val = this.value;
        if (DOM.searchStudioClear) DOM.searchStudioClear.style.display = val ? "inline-flex" : "none";
        if (DOM.searchInput) DOM.searchInput.value = val;
        if (searchDebounce) clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => executePhoneticSearch(val), 130);
      });
    }

    if (DOM.searchStudioClear) {
      DOM.searchStudioClear.addEventListener("click", () => {
        SoundFX.playClick();
        if (DOM.searchStudioInput) DOM.searchStudioInput.value = "";
        if (DOM.searchInput) DOM.searchInput.value = "";
        DOM.searchStudioClear.style.display = "none";
        renderSearchStudioEmpty();
        if (DOM.searchStudioInput) DOM.searchStudioInput.focus();
      });
    }

    if (DOM.searchBookFilters) {
      DOM.searchBookFilters.querySelectorAll("[data-search-book]").forEach((btn) => {
        btn.addEventListener("click", () => {
          SoundFX.playClick();
          AppState.searchBook = btn.getAttribute("data-search-book");
          DOM.searchBookFilters.querySelectorAll("[data-search-book]").forEach((b) => b.classList.toggle("active", b === btn));
          executePhoneticSearch(DOM.searchStudioInput ? DOM.searchStudioInput.value : "");
        });
      });
    }

    if (DOM.searchTypeFilters) {
      DOM.searchTypeFilters.querySelectorAll("[data-search-type]").forEach((btn) => {
        btn.addEventListener("click", () => {
          SoundFX.playClick();
          AppState.searchType = btn.getAttribute("data-search-type");
          DOM.searchTypeFilters.querySelectorAll("[data-search-type]").forEach((b) => b.classList.toggle("active", b === btn));
          executePhoneticSearch(DOM.searchStudioInput ? DOM.searchStudioInput.value : "");
        });
      });
    }

    // In-Chapter Find Bar
    let findDebounce = null;
    if (DOM.chapterFindInput) {
      DOM.chapterFindInput.addEventListener("input", function () {
        if (findDebounce) clearTimeout(findDebounce);
        const q = this.value;
        findDebounce = setTimeout(() => runInChapterFind(q), 140);
      });
    }
    if (DOM.findPrevBtn) DOM.findPrevBtn.addEventListener("click", () => stepInChapterFind(-1));
    if (DOM.findNextBtn) DOM.findNextBtn.addEventListener("click", () => stepInChapterFind(1));
    if (DOM.findCloseBtn) {
      DOM.findCloseBtn.addEventListener("click", () => {
        if (DOM.chapterFindBar) DOM.chapterFindBar.classList.remove("open");
        if (DOM.chapterFindInput) DOM.chapterFindInput.value = "";
        runInChapterFind("");
      });
    }
  }

  // ==========================================================================
  // DOM ELEMENT CACHE & BOOTLOADER (DIRECTIVE 5: STRICT PER-MODULE ISOLATION)
  // ==========================================================================
  function cacheDOMElements() {
    DOM.appHeader = document.getElementById("app-header");
    DOM.metaThemeColor = document.getElementById("meta-theme-color");
    DOM.readingTocJump = document.getElementById("btn-reading-toc-jump");
    DOM.brandHomeBtn = document.getElementById("btn-brand-home");
    DOM.readingBookBadge = document.getElementById("reading-header-book-badge");
    DOM.readingTitle = document.getElementById("reading-header-title");
    DOM.readingSub = document.getElementById("reading-header-sub");
    DOM.headerLangCycleBtn = document.getElementById("btn-header-lang-cycle");
    DOM.headerLangLabel = document.getElementById("header-lang-label");
    DOM.readingSearchBtn = document.getElementById("btn-reading-search");
    DOM.settingsToggleBtn = document.getElementById("btn-toggle-settings");
    DOM.bookmarkToggleBtn = document.getElementById("btn-toggle-bookmarks");
    DOM.bookmarkBadge = document.getElementById("bookmark-count-badge");
    DOM.readingActionsMenuBtn = document.getElementById("btn-reading-actions-menu");
    DOM.readingProgressFill = document.getElementById("reading-progress-fill");
    DOM.exitZenBtn = document.getElementById("btn-exit-zen");

    DOM.chapterFindBar = document.getElementById("chapter-find-bar");
    DOM.chapterFindInput = document.getElementById("chapter-find-input");
    DOM.chapterFindCount = document.getElementById("chapter-find-count");
    DOM.findPrevBtn = document.getElementById("btn-find-prev");
    DOM.findNextBtn = document.getElementById("btn-find-next");
    DOM.findCloseBtn = document.getElementById("btn-find-close");

    DOM.bookTabsContainer = document.getElementById("book-tabs-container");
    DOM.searchInput = document.getElementById("search-input");
    DOM.searchClearBtn = document.getElementById("search-clear-btn");
    DOM.resumeStrip = document.getElementById("resume-strip");
    DOM.resumeStripTitle = document.getElementById("resume-strip-title");
    DOM.articleContainer = document.getElementById("article-viewport");

    DOM.blockActionPill = document.getElementById("block-action-pill");
    DOM.pillCopyBtn = document.getElementById("btn-pill-copy");
    DOM.pillWaBtn = document.getElementById("btn-pill-wa");
    DOM.pillBasketBtn = document.getElementById("btn-pill-basket");
    DOM.pillHighlightBtn = document.getElementById("btn-pill-highlight");
    DOM.pillNoteBtn = document.getElementById("btn-pill-note");
    DOM.pillCloseBtn = document.getElementById("btn-pill-close");

    DOM.dockPrevBtn = document.getElementById("btn-dock-prev");
    DOM.dockNextBtn = document.getElementById("btn-dock-next");
    DOM.dockIndicator = document.getElementById("dock-chapter-indicator");
    DOM.dockIndicatorTitle = document.getElementById("dock-indicator-title");
    DOM.dockIndicatorSub = document.getElementById("dock-indicator-sub");
    DOM.dockCopyBtn = document.getElementById("btn-dock-copy");

    DOM.searchDeckOverlay = document.getElementById("search-deck-overlay");
    DOM.searchStudioInput = document.getElementById("search-studio-input");
    DOM.searchStudioClear = document.getElementById("search-studio-clear");
    DOM.searchDeckCloseBtn = document.getElementById("btn-close-search-deck");
    DOM.searchBookFilters = document.getElementById("search-book-filters");
    DOM.searchTypeFilters = document.getElementById("search-type-filters");
    DOM.searchDeckTitle = document.getElementById("search-deck-title");
    DOM.searchDeckBody = document.getElementById("search-deck-body");

    DOM.drawerOverlay = document.getElementById("drawer-overlay");
    DOM.tocDrawer = document.getElementById("toc-drawer");
    DOM.tocBookTitle = document.getElementById("toc-book-title");
    DOM.tocChCount = document.getElementById("toc-ch-count");
    DOM.tocOutlineCount = document.getElementById("toc-outline-count");
    DOM.tocFilterInput = document.getElementById("toc-filter-input");
    DOM.tocList = document.getElementById("toc-list");
    DOM.tocOutlineList = document.getElementById("toc-outline-list");

    DOM.studyDrawer = document.getElementById("bookmarks-drawer");
    DOM.studyBmCount = document.getElementById("study-bm-count");
    DOM.studyNotesCount = document.getElementById("study-notes-count");
    DOM.studyBasketCount = document.getElementById("study-basket-count");
    DOM.bookmarksList = document.getElementById("bookmarks-list");
    DOM.notesList = document.getElementById("notes-list");
    DOM.basketPanel = document.getElementById("basket-panel");
    DOM.basketActionsBar = document.getElementById("basket-actions-bar");
    DOM.basketCopyBtn = document.getElementById("btn-basket-copy");
    DOM.basketWaBtn = document.getElementById("btn-basket-wa");
    DOM.basketClearBtn = document.getElementById("btn-basket-clear");
    DOM.basketList = document.getElementById("basket-list");
    DOM.exportBackupBtn = document.getElementById("btn-export-backup");
    DOM.importBackupBtn = document.getElementById("btn-import-backup");
    DOM.importBackupInput = document.getElementById("import-backup-input");

    DOM.fnSheet = document.getElementById("footnote-sheet");
    DOM.fnSheetTitle = document.getElementById("footnote-sheet-title");
    DOM.fnSheetBody = document.getElementById("footnote-sheet-body");
    DOM.prevFnBtn = document.getElementById("btn-prev-fn");
    DOM.nextFnBtn = document.getElementById("btn-next-fn");
    DOM.closeFnBtn = document.getElementById("btn-close-footnote");

    DOM.chapterMenuSheet = document.getElementById("chapter-menu-sheet");
    DOM.closeChapterMenuBtn = document.getElementById("btn-close-chapter-menu");
    DOM.readingCopyBtn = document.getElementById("btn-reading-copy");
    DOM.readingShareBtn = document.getElementById("btn-reading-share");
    DOM.readingBookmarkBtn = document.getElementById("btn-reading-bookmark");
    DOM.readingBookmarkLbl = document.getElementById("btn-reading-bookmark-lbl");
    DOM.sheetReadBtn = document.getElementById("btn-sheet-read");
    DOM.sheetReadLbl = document.getElementById("btn-sheet-read-lbl");
    DOM.sheetFindBtn = document.getElementById("btn-sheet-find");
    DOM.sheetZenBtn = document.getElementById("btn-sheet-zen");

    DOM.settingsModal = document.getElementById("settings-modal");
    DOM.fontSizeVal = document.getElementById("font-size-val");
    DOM.fontSizeReadout = document.getElementById("font-size-readout");
    DOM.fontDecBtn = document.getElementById("btn-font-dec");
    DOM.fontIncBtn = document.getElementById("btn-font-inc");
    DOM.soundToggle = document.getElementById("sound-fx-toggle");
    DOM.wakeLockToggle = document.getElementById("wake-lock-toggle");

    DOM.noteModal = document.getElementById("note-modal");
    DOM.notePreview = document.getElementById("note-block-preview");
    DOM.noteTextarea = document.getElementById("note-textarea");
    DOM.deleteNoteBtn = document.getElementById("btn-delete-note");
    DOM.saveNoteBtn = document.getElementById("btn-save-note");

    DOM.fabTop = document.getElementById("fab-back-to-top");
    DOM.toastBanner = document.getElementById("toast-banner");
    DOM.toastIcon = document.getElementById("toast-icon");
    DOM.toastMessage = document.getElementById("toast-message");
  }

  function registerPWA() {
    if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.protocol === "http:")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  function appBootloader() {
    try { SoundFX.init(); } catch (e) { console.warn("Audio init skipped:", e); }
    try { cacheDOMElements(); } catch (e) { console.error("DOM cache error:", e); }
    try { initPersistence(); } catch (e) { console.error("Persistence error:", e); }
    try { initThemeAndTypography(); } catch (e) { console.error("Theme error:", e); }
    try { initBlockInteractions(); } catch (e) { console.error("Block interactions error:", e); }
    try { initNavigation(); } catch (e) { console.error("Navigation error:", e); }
    try { initSearchController(); } catch (e) { console.error("Search init error:", e); }
    try { registerPWA(); } catch (e) { console.warn("SW skipped:", e); }

    try {
      updateStudyCounts();
      const loadedHash = applyHashRouteIfPresent();
      if (!loadedHash) {
        const lastBook = AppState.progressByBook._lastBookId || "bahar_e_shariat_16";
        const lastProg = AppState.progressByBook[lastBook];
        if (lastProg && typeof lastProg.chIdx === "number") {
          switchToBook(lastBook, lastProg.chIdx, lastProg.blockId || null);
        } else {
          switchToBook("bahar_e_shariat_16", 0);
        }
      }
      if (AppState.settings.wakeLockDesired) syncWakeLock();
    } catch (e) {
      console.error("Initial render error:", e);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", appBootloader);
  } else {
    appBootloader();
  }
})();
