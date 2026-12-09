/**
 * CommandsEngine - Quranic Divine Commands & Injunctions Engine (Ahkam-e-Ilahi)
 * Part of Quran Deep Analyzer Suite
 * Supports Single Page Application (SPA) native tab mounting (#tab-commands) and standalone mode
 */
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    const instance = factory();
    module.exports = instance;
    if (root) root.CommandsEngine = instance;
  } else {
    root.CommandsEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  let initialized = false;
  let data = null;

  const categoryMap = {
    health: { name_en: "Health & Hygiene", icon: "🥗" },
    speech: { name_en: "Speech & Truth", icon: "🗣️" },
    compassion: { name_en: "Charity & Feeding", icon: "🍲" },
    social_peace: { name_en: "Social Harmony", icon: "🤝" },
    mental_peace: { name_en: "Mental Peace & Sabr", icon: "🧠" },
    finance: { name_en: "Financial Ethics", icon: "⚖️" },
    family: { name_en: "Parents & Family", icon: "👨‍👩‍👧" },
    justice: { name_en: "Justice & Humility", icon: "🏛️" }
  };

  // State
  let activePolarity = "all";
  let activeCategory = "all";
  let activeLang = "both-ur";
  let activeView = "cards";
  let activeSortMode = "default";
  let searchQuery = "";
  const tafsirCache = new Map();

  const CHUNK_SIZE = 12;
  let renderedCount = 0;
  let currentFilteredItems = [];
  let observer = null;

  // Audio state
  let audioPlayer = null;
  let currentlyPlayingIndex = -1;

  function initData() {
    data = window.QURAN_COMMANDS_DATA;
    if (data && data.items) {
      data.items.forEach(it => {
        const words = (it.arabic || "").trim().split(/\s+/).filter(Boolean);
        it.word_count = words.length;
        const rawFirstWord = words[0] || "";
        it.clean_first_word = rawFirstWord.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
      });
    }
    try {
      const savedLang = localStorage.getItem("quran_bidi_lang_order");
      if (savedLang) activeLang = savedLang;
    } catch(e) {}
  }

  function getBookmarks() {
    try {
      const saved = localStorage.getItem("quran_commands_starred");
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
    let list = getBookmarks();
    if (list.includes(serial)) {
      list = list.filter(id => id !== serial);
      showToast("Removed from saved directives");
    } else {
      list.push(serial);
      showToast("Saved to directives ⭐");
    }
    try {
      localStorage.setItem("quran_commands_starred", JSON.stringify(list));
    } catch(e) {}
    renderList();
  }

  function showToast(msg) {
    const toast = document.getElementById("toast-popup") || document.getElementById("native-toast-popup");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, 2400);
  }

  function highlightText(text, query) {
    if (!query || !text) return text || "";
    const cleanQ = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${cleanQ})`, "gi");
    return text.replace(regex, `<mark class="cmd-highlight">$1</mark>`);
  }

  function computeFilteredItems() {
    if (!data || !data.items) return [];
    let items = [...data.items];

    if (activePolarity !== "all") {
      if (activePolarity === "starred") {
        const starred = getBookmarks();
        items = items.filter(it => starred.includes(it.serial));
      } else {
        items = items.filter(it => it.polarity === activePolarity);
      }
    }

    if (activeCategory !== "all") {
      items = items.filter(it => it.category_id === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter(it => {
        return (
          (it.title_en && it.title_en.toLowerCase().includes(q)) ||
          (it.title_ur && it.title_ur.includes(q)) ||
          (it.arabic && it.arabic.includes(q)) ||
          (it.translation_english && it.translation_english.toLowerCase().includes(q)) ||
          (it.translation_urdu_kanzul_iman && it.translation_urdu_kanzul_iman.includes(q)) ||
          (it.translation_urdu_kanzul_irfan && it.translation_urdu_kanzul_irfan.includes(q)) ||
          (it.wisdom_benefit_en && it.wisdom_benefit_en.toLowerCase().includes(q)) ||
          (it.wisdom_benefit_ur && it.wisdom_benefit_ur.includes(q)) ||
          (it.chapter_coordinate && it.chapter_coordinate.includes(q)) ||
          (`${it.surah_id}:${it.ayah_num}`.includes(q))
        );
      });
    }

    if (activeSortMode === "words_asc") {
      items.sort((a, b) => a.word_count - b.word_count || a.serial - b.serial);
    } else if (activeSortMode === "words_desc") {
      items.sort((a, b) => b.word_count - a.word_count || a.serial - b.serial);
    } else if (activeSortMode === "alpha") {
      items.sort((a, b) => a.clean_first_word.localeCompare(b.clean_first_word, "ar") || a.serial - b.serial);
    } else if (activeSortMode === "surah") {
      items.sort((a, b) => (a.surah_id - b.surah_id) || (a.ayah_num - b.ayah_num) || a.serial - b.serial);
    } else {
      items.sort((a, b) => a.serial - b.serial);
    }

    return items;
  }

  function getReciterFolder() {
    const reciterSelect = document.getElementById("audio-reciter-select") || document.getElementById("native-audio-reciter-select");
    const val = reciterSelect ? reciterSelect.value : "alafasy";
    if (window.RECITERS && window.RECITERS[val] && window.RECITERS[val].baseUrl) {
      return window.RECITERS[val].baseUrl.replace(/^https:\/\/everyayah\.com\/data\/|\/$/g, '');
    }
    return val.includes('_') ? val : "Alafasy_128kbps";
  }

  function getAudioUrl(surahId, ayahNum) {
    if (window.AudioTartilCompanion && typeof window.AudioTartilCompanion.getAyahAudioUrl === "function") {
      return window.AudioTartilCompanion.getAyahAudioUrl(surahId, ayahNum);
    }
    const sStr = String(surahId).padStart(3, "0");
    const aStr = String(ayahNum).padStart(3, "0");
    return `https://everyayah.com/data/${getReciterFolder()}/${sStr}${aStr}.mp3`;
  }

  function playAyahByIndex(idx) {
    if (idx < 0 || idx >= currentFilteredItems.length) return;
    const it = currentFilteredItems[idx];
    const controller = window.AudioTartilCompanion;

    if (controller && typeof controller.playRange === "function") {
      const started = controller.playRange(
        it.surah_id,
        it.ayah_num,
        it.ayah_num,
        {
          sourceType: "command",
          serial: it.serial,
          label: `Cmd #${it.serial} (${it.surah_name_roman})`,
          onStateChange: (st) => {
            const active = st.isPlaying && st.meta && st.meta.sourceType === "command";
            currentlyPlayingIndex = active ? idx : -1;
            document.querySelectorAll(".command-card").forEach(c => c.classList.remove("playing-now"));
            if (active) {
              const cardElem = document.getElementById(`card-${st.meta.serial}`);
              if (cardElem) cardElem.classList.add("playing-now");
            }
            updatePlayButtons(active, st.meta ? st.meta.serial : -1);
          }
        }
      );
      currentlyPlayingIndex = started ? idx : -1;
      updatePlayButtons(started, it.serial);
      return;
    }
  }

  function updatePlayButtons(isPlaying, activeSerial) {
    document.querySelectorAll(".command-card .play-btn, .checklist-row .play-btn").forEach(btn => {
      const serial = parseInt(btn.dataset.serial, 10);
      const active = (serial === activeSerial && isPlaying);
      btn.classList.toggle("playing", active);
      btn.innerHTML = window.AtelierIcons ? window.AtelierIcons.icon(active ? 'pause' : 'play', 14) : (active ? "⏸" : "▶");
    });
  }

  function toggleAudioPlayback() {
    const controller = window.AudioTartilCompanion;
    if (!controller) return;
    if (!controller.isPlaying && currentlyPlayingIndex < 0) {
      if (currentFilteredItems.length > 0) playAyahByIndex(0);
    } else {
      controller.togglePlay();
    }
  }

  function formatWhatsApp(it) {
    const arText = window.WaqfEngine ? window.WaqfEngine.appendPlainTextStopSign(it.arabic, it.ayah_num) : it.arabic;
    const pBadge = it.polarity === "command" ? "✅ COMMAND (DO THIS)" : "🚫 PROHIBITION (AVOID THIS)";
    return `📜 *Divine Commands & Injunctions (#${it.serial})* 📜\n` +
           `🏷️ *${it.title_en}* [${pBadge}]\n` +
           `📌 *${it.title_ur}*\n` +
           `📍 *Surah ${it.surah_name_roman} (${it.surah_name_ar}) [${it.surah_id}:${it.ayah_num}]*\n\n` +
           `📖 *Sacred Arabic:*\n${arText}\n\n` +
           `💎 *Kanzul Iman Urdu Translation (Imam Ahmad Raza Khan):*\n${it.translation_urdu_kanzul_iman}\n\n` +
           (it.translation_urdu_kanzul_irfan ? `✨ *Kanzul Irfan Urdu Translation (Mufti Qasim Qadri):*\n${it.translation_urdu_kanzul_irfan}\n\n` : '') +
           `🌐 *English Translation (Saheeh International):*\n${it.translation_english}\n\n` +
           `💡 *Human Flourishing & Health Wisdom:*\n${it.wisdom_benefit_en}\n\n` +
           `✨ *Quran Deep Analyzer*\nhttps://hamidgazi.github.io/app-portal/`;
  }

  function copyCardText(it) {
    const text = formatWhatsApp(it);
    navigator.clipboard.writeText(text).then(() => {
      showToast("Directive copied to clipboard!");
    }).catch(() => {
      showToast("Failed to copy");
    });
  }

  async function loadTafsir(surahId, ayahNum, serial, btn) {
    const drawer = document.getElementById(`tafsir-drawer-${serial}`);
    const body = document.getElementById(`tafsir-body-${serial}`);
    if (!drawer || !body) return;

    const isVisible = drawer.style.display !== "none";
    if (isVisible) {
      drawer.style.display = "none";
      btn.classList.remove("active");
      return;
    }

    drawer.style.display = "block";
    btn.classList.add("active");

    const cacheKey = `${surahId}:${ayahNum}`;
    if (tafsirCache.has(cacheKey)) {
      body.innerHTML = tafsirCache.get(cacheKey);
      return;
    }

    body.innerHTML = `<div class="tafsir-loading-note">Loading Sirat-ul-Jinan commentary...</div>`;
    try {
      let verse = null;
      if (window.CorpusEngine && typeof window.CorpusEngine.getAyahData === "function") {
        const res = await window.CorpusEngine.getAyahData(surahId, ayahNum);
        verse = res && res.ayah;
      }
      if (!verse && window.location.protocol.startsWith("http")) {
        const sNum = String(surahId).padStart(3, "0");
        const resp = await fetch(`data/surahs/${sNum}.json`);
        if (resp.ok) {
          const sData = await resp.json();
          verse = (sData.ayat || []).find(a => (a.number === ayahNum || a.ayahNum === ayahNum));
        }
      }
      if (verse && verse.tafseer_sirat_ul_jinan) {
        let cleaned = verse.tafseer_sirat_ul_jinan
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<p[^>]*class="?MsoNormal"?[^>]*>/gi, '<p>')
          .replace(/style="[^"]*"/gi, '')
          .replace(/lang="[^"]*"/gi, '');
        tafsirCache.set(cacheKey, cleaned);
        body.innerHTML = cleaned;
      } else {
        body.innerHTML = `<div class="tafsir-loading-note">Commentary not indexed for this verse.</div>`;
      }
    } catch(err) {
      body.innerHTML = `<div class="tafsir-error-note">Unable to load commentary: ${err.message || String(err)}</div>`;
    }
  }

  function jumpToAnalyzer(surahId, ayahNum) {
    if (window.NavigationHistory && typeof window.NavigationHistory.pushReturnContext === 'function') {
      window.NavigationHistory.pushReturnContext({
        originTab: 'commands',
        label: `Return to Commands`,
        scrollY: window.scrollY
      });
    }
    if (typeof window.switchAppTab === 'function') {
      window.switchAppTab('ayahs');
    }
    if (window.CorpusEngine && typeof window.CorpusEngine.jumpToAyah === 'function') {
      window.CorpusEngine.jumpToAyah(surahId, ayahNum);
    }
  }

  function buildCardHTML(it, idx) {
    const isCommand = it.polarity === "command";
    const polarityBadge = isCommand
      ? `<span class="command-polarity-badge command"><span class="editorial-dot" aria-hidden="true"></span>Command</span>`
      : `<span class="command-polarity-badge prohibition"><span class="editorial-dot" aria-hidden="true"></span>Prohibition</span>`;

    const isStarred = isBookmarked(it.serial);
    const starBtnHtml = `
      <button type="button" class="card-icon-btn star-btn ${isStarred ? 'bookmarked' : ''}" data-serial="${it.serial}" title="${isStarred ? 'Remove Bookmark' : 'Bookmark Directive'}" aria-label="Bookmark">
        ${window.AtelierIcons ? window.AtelierIcons.icon(isStarred ? 'starFilled' : 'star', 14) : (isStarred ? '★' : '☆')}
      </button>`;

    const hTitleEn = highlightText(it.title_en, searchQuery);
    const hTitleUr = highlightText(it.title_ur, searchQuery);
    const hAr = highlightText(it.arabic, searchQuery);
    const hKi = highlightText(it.translation_urdu_kanzul_iman, searchQuery);
    const hKr = it.translation_urdu_kanzul_irfan ? highlightText(it.translation_urdu_kanzul_irfan, searchQuery) : "";
    const hEn = highlightText(it.translation_english, searchQuery);
    const hWisdomEn = highlightText(it.wisdom_benefit_en, searchQuery);
    const hWisdomUr = highlightText(it.wisdom_benefit_ur, searchQuery);

    let gMode = "ki_en";
    try {
      gMode = (window.DisplaySettings && window.DisplaySettings.getTranslationMode()) ||
              localStorage.getItem("quran_translation_mode") || "ki_en";
    } catch(e) {}
    const useUrdu = activeLang !== "en" && gMode !== "en_only";
    const useEnglish = activeLang !== "ur" && (gMode === "ki_en" || gMode === "all3" || gMode === "en_only" || activeLang.startsWith("both") || activeLang === "en");
    const showKanzulIman = gMode !== "kr_only";
    const showKanzulIrfan = gMode === "kr_only" || gMode === "all3";
    const showUrdu = useUrdu;
    const showEnglish = useEnglish;
    const isEngFirst = activeLang === "both-en";

    const formattedAr = window.WaqfEngine ? window.WaqfEngine.formatArabicWithStopSigns(hAr, it.ayah_num) : hAr;

    if (activeView === "cards") {
      return `
        <article class="command-card ${isCommand ? 'command-type' : 'prohibition-type'}" id="card-${it.serial}" data-idx="${idx}" data-serial="${it.serial}">
          <div class="streamlined-card-header">
            <div class="streamlined-header-left">
              <span class="command-serial-pill">#${it.serial}</span>
              ${polarityBadge}
              <span class="command-surah-pill">${it.surah_name_roman} • ${it.surah_id}:${it.ayah_num}</span>
              <span class="command-cat-badge">${it.category_name_en}</span>
            </div>
            <div class="streamlined-header-right card-icon-rail">
              <button type="button" class="card-icon-btn play-btn" data-serial="${it.serial}" data-idx="${idx}" title="Recite Ayah" aria-label="Recite Ayah">
                ${window.AtelierIcons ? window.AtelierIcons.icon('play', 14) : '▶'}
              </button>
              <button type="button" class="card-icon-btn star-btn ${isStarred ? 'bookmarked' : ''}" data-serial="${it.serial}" title="${isStarred ? 'Remove Bookmark' : 'Bookmark Directive'}" aria-label="Bookmark">
                ${window.AtelierIcons ? window.AtelierIcons.icon(isStarred ? 'starFilled' : 'star', 14) : (isStarred ? '★' : '☆')}
              </button>
              <div class="card-overflow-wrap">
                <button type="button" class="card-icon-btn card-overflow-trigger" title="More Actions" aria-label="More Directive Actions" aria-expanded="false">
                  ${window.AtelierIcons ? window.AtelierIcons.icon('moreDots', 15) : '⋯'}
                </button>
                <div class="card-overflow-menu" role="menu">
                  <button type="button" class="overflow-item wisdom-toggle-btn" data-serial="${it.serial}">
                    <span>💡 Living Wisdom &amp; Rationale</span>
                  </button>
                  <button type="button" class="overflow-item tafsir-btn" data-surah="${it.surah_id}" data-ayah="${it.ayah_num}" data-serial="${it.serial}">
                    <span>📖 Read Tafsir Sirat-ul-Jinan</span>
                  </button>
                  <button type="button" class="overflow-item open-notebook-btn" data-surah="${it.surah_id}" data-ayah="${it.ayah_num}">
                    <span>✍ Add Study Note</span>
                  </button>
                  <button type="button" class="overflow-item analyzer-btn" data-surah="${it.surah_id}" data-ayah="${it.ayah_num}">
                    <span>🔍 Open in Quran Reader ↗</span>
                  </button>
                  <button type="button" class="overflow-item copy-btn" data-idx="${idx}">
                    <span>📋 Copy Directive</span>
                  </button>
                  <button type="button" class="overflow-item whatsapp-btn" data-idx="${idx}">
                    <span>💬 Share on WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="streamlined-arabic-box" dir="rtl">${formattedAr}</div>

          <div class="command-content-grid ${!showEnglish ? 'urdu-only-grid' : (!showUrdu ? 'en-only-grid' : '')} ${isEngFirst ? 'mobile-order-en-first' : ''}">
            ${showUrdu ? `
              <div class="command-pane-ur">
                <div class="command-title-ur" dir="rtl">${hTitleUr}</div>
                <div class="trans-stack-ur">
                  ${showKanzulIman ? `
                    <div class="trans-item-ur">
                      <div class="trans-header">
                        <span class="trans-source-tag ki">Kanzul Iman</span>
                      </div>
                      <div class="trans-body-ur" dir="rtl">${hKi}</div>
                    </div>
                  ` : ''}
                  ${(showKanzulIrfan && hKr) ? `
                    <div class="trans-item-ur" style="margin-top: 4px;">
                      <div class="trans-header">
                        <span class="trans-source-tag kr">Kanzul Irfan</span>
                      </div>
                      <div class="trans-body-ur" dir="rtl">${hKr}</div>
                    </div>
                  ` : ''}
                </div>
              </div>
            ` : ''}

            ${showEnglish ? `
              <div class="command-pane-en">
                <div class="command-title-en" dir="ltr">${hTitleEn}</div>
                <div class="trans-stack-en">
                  <div class="trans-item-en">
                    <div class="trans-header">
                      <span class="trans-source-tag en">Saheeh International</span>
                    </div>
                    <div class="trans-body-en">${hEn}</div>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="command-wisdom-drawer streamlined-living-wisdom-drawer" id="wisdom-drawer-${it.serial}" style="display: none;">
            <div class="wisdom-title">💡 Living Wisdom &amp; Rationale:</div>
            <div class="wisdom-en">${hWisdomEn}</div>
            <div class="wisdom-ur" dir="rtl">${hWisdomUr}</div>
          </div>

          <div class="command-tafsir-drawer" id="tafsir-drawer-${it.serial}" style="display: none;">
            <div class="tafsir-header-title">📖 Tafsir Sirat-ul-Jinan — Surah ${it.surah_name_roman} Ayah ${it.ayah_num}</div>
            <div class="tafsir-content-body" id="tafsir-body-${it.serial}"></div>
          </div>
        </article>
      `;
    } else if (activeView === "collapsible") {
      return `
        <article class="command-card collapsible-mode" id="card-${it.serial}" data-idx="${idx}" data-serial="${it.serial}">
          <div class="command-card-header">
            <div class="command-headline">
              <span class="command-serial-pill">#${it.serial}</span>
              ${polarityBadge}
              <span class="command-sphere-tag">${it.category_name_en}</span>
              <span class="command-words-tag">${it.word_count} Words</span>
            </div>
            <div class="command-header-actions">
              ${starBtnHtml}
              <div class="command-ref-badge">Surah ${it.surah_name_roman} [${it.surah_id}:${it.ayah_num}]</div>
              <span class="chevron-indicator" aria-hidden="true">▾</span>
            </div>
          </div>

          <div class="command-content-grid ${!showEnglish ? 'urdu-only-grid' : (!showUrdu ? 'en-only-grid' : '')} ${isEngFirst ? 'mobile-order-en-first' : ''}">
            ${showUrdu ? `<div class="command-pane-ur"><div class="command-title-ur" dir="rtl">${hTitleUr}</div></div>` : ''}
            ${showEnglish ? `<div class="command-pane-en"><div class="command-title-en" dir="ltr">${hTitleEn}</div></div>` : ''}
          </div>

          <div class="command-collapsible-body" id="col-body-${it.serial}">
            <div class="command-arabic-text" dir="rtl">${formattedAr}</div>
            <div class="command-content-grid ${!showEnglish ? 'urdu-only-grid' : (!showUrdu ? 'en-only-grid' : '')} ${isEngFirst ? 'mobile-order-en-first' : ''}">
              ${showUrdu ? `
                <div class="command-pane-ur">
                  <div class="trans-stack-ur">
                    <div class="trans-item-ur">
                      <div class="trans-header">
                        <span class="trans-source-tag ki">کنز الایمان</span>
                      </div>
                      <div class="trans-body-ur">${hKi}</div>
                    </div>
                    ${hKr ? `
                      <div class="trans-item-ur" style="margin-top: 4px;">
                        <div class="trans-header">
                          <span class="trans-source-tag kr">کنز العرفان</span>
                        </div>
                        <div class="trans-body-ur">${hKr}</div>
                      </div>
                    ` : ''}
                  </div>
                </div>
              ` : ''}
              ${showEnglish ? `
                <div class="command-pane-en">
                  <div class="trans-stack-en">
                    <div class="trans-item-en">
                      <div class="trans-header">
                        <span class="trans-source-tag en">Saheeh International</span>
                      </div>
                      <div class="trans-body-en">${hEn}</div>
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>
            <div class="command-card-footer">
              <div class="card-actions-left">
                <button class="card-action-btn play-btn" data-serial="${it.serial}" data-idx="${idx}" title="Listen to Tartil Recitation"><span>▶ Recite</span></button>
                <button class="card-action-btn wisdom-toggle-btn" data-serial="${it.serial}"><span>💡 Wisdom</span></button>
                <button class="card-action-btn tafsir-btn" data-surah="${it.surah_id}" data-ayah="${it.ayah_num}" data-serial="${it.serial}"><span>📖 Tafsir</span></button>
                <button class="card-action-btn analyzer-btn" data-surah="${it.surah_id}" data-ayah="${it.ayah_num}"><span>🔍 Deep Analyzer ↗</span></button>
              </div>
            </div>
            <div class="command-wisdom-drawer streamlined-living-wisdom-drawer" id="wisdom-drawer-${it.serial}" style="display: none;">
              <div class="wisdom-title">💡 Living Wisdom &amp; Rationale:</div>
              <div class="wisdom-en">${hWisdomEn}</div>
              <div class="wisdom-ur" dir="rtl">${hWisdomUr}</div>
            </div>
            <div class="command-tafsir-drawer" id="tafsir-drawer-${it.serial}" style="display: none;">
              <div class="tafsir-header-title">📖 Tafsir Sirat-ul-Jinan — Surah ${it.surah_name_roman} Ayah ${it.ayah_num}</div>
              <div class="tafsir-content-body" id="tafsir-body-${it.serial}"></div>
            </div>
          </div>
        </article>
      `;
    } else {
      return `
        <div class="checklist-row" id="check-${it.serial}" data-idx="${idx}" data-serial="${it.serial}">
          <div class="checklist-left">
            <span class="checklist-serial">#${it.serial}</span>
            <span class="checklist-polarity-icon">${isCommand ? '✅' : '🚫'}</span>
            <span class="checklist-title" style="direction: ltr; text-align: left;">${hTitleEn}</span>
            <span class="checklist-ref">Surah ${it.surah_name_roman} [${it.surah_id}:${it.ayah_num}]</span>
          </div>
          <div class="checklist-actions">
            <button class="card-action-btn play-btn" data-serial="${it.serial}" data-idx="${idx}" title="Listen to Tartil">▶</button>
            <button class="card-action-btn star-btn ${isStarred ? 'bookmarked' : ''}" data-serial="${it.serial}" title="Bookmark">${isStarred ? '★' : '☆'}</button>
            <button class="card-action-btn whatsapp-btn" data-idx="${idx}" title="Share on WhatsApp">📲</button>
            <button class="card-action-btn analyzer-btn" data-surah="${it.surah_id}" data-ayah="${it.ayah_num}" title="Open in Ayah Analyzer">↗</button>
          </div>
        </div>
      `;
    }
  }

  function getContainer() {
    return document.getElementById("native-commands-list") || document.getElementById("commands-list-mount");
  }

  function getSentinel() {
    return document.getElementById("native-commands-sentinel") || document.getElementById("scroll-sentinel");
  }

  function renderNextChunk() {
    if (renderedCount >= currentFilteredItems.length) return;
    const nextBatch = currentFilteredItems.slice(renderedCount, renderedCount + CHUNK_SIZE);
    const container = getContainer();
    if (!container) return;

    let chunkHTML = "";
    let prevCat = renderedCount > 0 ? currentFilteredItems[renderedCount - 1].category_id : null;

    nextBatch.forEach((it, i) => {
      const globalIdx = renderedCount + i;
      if (activeCategory === "all" && !searchQuery && activeSortMode === "default" && it.category_id !== prevCat) {
        const catInfo = categoryMap[it.category_id] || { name_en: it.category_name_en, icon: it.category_icon };
        chunkHTML += `
          <div class="category-section-header" id="category-section-${it.category_id}">
            <div class="cat-sec-title-wrap">
              <span class="cat-sec-icon">${catInfo.icon}</span>
              <h3 class="cat-sec-title" style="direction: ltr; font-family: var(--font-ui), sans-serif; font-size: 1.15rem;">${catInfo.name_en}</h3>
            </div>
            <span class="cat-sec-badge" style="font-family: var(--font-urdu), serif; font-size: 0.95rem;">${it.category_name_ur}</span>
          </div>
        `;
        prevCat = it.category_id;
      }
      chunkHTML += buildCardHTML(it, globalIdx);
    });

    const sentinel = getSentinel();
    if (sentinel) {
      sentinel.insertAdjacentHTML("beforebegin", chunkHTML);
    } else {
      container.insertAdjacentHTML("beforeend", chunkHTML);
    }

    renderedCount += nextBatch.length;
    if (renderedCount >= currentFilteredItems.length) {
      if (observer) observer.disconnect();
      if (sentinel) sentinel.style.display = "none";
    }
  }

  function ensureRenderedUpToIndex(idx) {
    while (renderedCount <= idx && renderedCount < currentFilteredItems.length) {
      renderNextChunk();
    }
  }

  function setupObserver() {
    if (observer) observer.disconnect();
    const sentinel = getSentinel();
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          renderNextChunk();
        }
      });
    }, { rootMargin: "300px" });

    observer.observe(sentinel);
  }

  function setupDelegation(container) {
    if (!container || container._hasCommandsDelegation) return;
    container._hasCommandsDelegation = true;

    container.addEventListener("click", (e) => {
      // 0. Card Overflow Menu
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

      // 0b. Add Study Note
      const noteBtn = e.target.closest(".open-notebook-btn");
      if (noteBtn && window.NotebookEngine) {
        const fn = window.NotebookEngine.openForAyah || window.NotebookEngine.openAyahNoteCreator;
        if (fn) fn.call(window.NotebookEngine, parseInt(noteBtn.dataset.surah, 10), parseInt(noteBtn.dataset.ayah, 10), "reflection");
        return;
      }

      // 1. Play Button
      const playBtn = e.target.closest(".play-btn");
      if (playBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const idx = parseInt(playBtn.dataset.idx, 10);
        if (!isNaN(idx)) playAyahByIndex(idx);
        return;
      }

      // 2. Star / Bookmark Button
      const starBtn = e.target.closest(".star-btn");
      if (starBtn) {
        e.stopPropagation();
        if (window.AudioSFX) window.AudioSFX.playClick();
        const serial = parseInt(starBtn.dataset.serial, 10);
        toggleBookmark(serial);
        return;
      }

      // 3. Wisdom Toggle
      const wisdomBtn = e.target.closest(".wisdom-toggle-btn");
      if (wisdomBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const serial = parseInt(wisdomBtn.dataset.serial, 10);
        const drawer = document.getElementById(`wisdom-drawer-${serial}`);
        if (drawer) {
          const isHidden = drawer.style.display === "none";
          drawer.style.display = isHidden ? "block" : "none";
          wisdomBtn.classList.toggle("active", isHidden);
        }
        return;
      }

      // 4. Tafsir Button
      const tafsirBtn = e.target.closest(".tafsir-btn");
      if (tafsirBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const sId = parseInt(tafsirBtn.dataset.surah, 10);
        const aNum = parseInt(tafsirBtn.dataset.ayah, 10);
        const serial = parseInt(tafsirBtn.dataset.serial, 10);
        loadTafsir(sId, aNum, serial, tafsirBtn);
        return;
      }

      // 5. Deep Analyzer Jump
      const analyzerBtn = e.target.closest(".analyzer-btn");
      if (analyzerBtn) {
        if (window.AudioSFX) window.AudioSFX.playTab();
        const sId = parseInt(analyzerBtn.dataset.surah, 10);
        const aNum = parseInt(analyzerBtn.dataset.ayah, 10);
        jumpToAnalyzer(sId, aNum);
        return;
      }

      // 6. WhatsApp Share
      const waBtn = e.target.closest(".whatsapp-btn");
      if (waBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const idx = parseInt(waBtn.dataset.idx, 10);
        const it = currentFilteredItems[idx];
        if (it) {
          const text = formatWhatsApp(it);
          const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
          window.open(waUrl, "_blank");
        }
        return;
      }

      // 7. Copy
      const copyBtn = e.target.closest(".copy-btn");
      if (copyBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const idx = parseInt(copyBtn.dataset.idx, 10);
        const it = currentFilteredItems[idx];
        if (it) copyCardText(it);
        return;
      }

      // 8. Collapsible Summary Accordion Toggle
      const colCard = e.target.closest(".command-card.collapsible-mode");
      if (colCard && !e.target.closest("button, a, .card-action-btn, .card-overflow-menu")) {
        const headerArea = e.target.closest(".command-card-header, .command-content-grid");
        if (headerArea) {
          if (window.AudioSFX) window.AudioSFX.playClick();
          colCard.classList.toggle("is-expanded");
        }
      }
    });
  }

  function renderList() {
    initData();
    currentFilteredItems = computeFilteredItems();
    const container = getContainer();
    const counterBadge = document.getElementById("commands-counter-badge") || document.getElementById("native-commands-counter-badge");
    const sentinel = getSentinel();

    if (counterBadge) counterBadge.textContent = `${currentFilteredItems.length} Directives`;
    if (!container) return;

    container.innerHTML = "";
    renderedCount = 0;

    if (sentinel) {
      container.appendChild(sentinel);
      sentinel.style.display = "block";
    }

    if (currentFilteredItems.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px; color: var(--text-dim); background: var(--bg-card-glass); border-radius: var(--radius-lg);">
          <div style="font-size: 2.8rem; margin-bottom: 10px;">🔍</div>
          <div style="font-size: 1.25rem; font-weight: 700; color: #fbbf24;">No directives found</div>
          <p style="margin-top: 6px; font-size: 0.92rem;">Please try a different search query or change filters.</p>
        </div>
      `;
      return;
    }

    renderNextChunk();
    setupObserver();
    setupDelegation(container);

    syncQuickScrubber();
  }

  function syncQuickScrubber() {
    if (!window.QuickScrubber) return;
    const container = getContainer();
    if (!container) return;
    const items = currentFilteredItems || [];
    window.QuickScrubber.init({
      context: "commands",
      containerId: container.id,
      itemSelector: ".command-card, .collapsible-mode, .checklist-row",
      totalItems: items.length,
      unitName: "commands",
      modalTitle: "Jump to Divine Command",
      getItemLabel: (idx) => {
        const it = items[idx - 1];
        const num = it ? it.serial : idx;
        const titleEn = it ? (it.title_en || it.title_ur || '') : `Command #${num}`;
        return {
          title: `Command #${num}: ${titleEn}`,
          subtitle: it ? `${it.title_ur || ''} • Surah ${it.surah_name_roman} [${it.surah_id}:${it.ayah_num}]` : ""
        };
      },
      onJump: (targetIdx) => {
        ensureRenderedUpToIndex(targetIdx - 1);
        const it = items[targetIdx - 1];
        if (!it) return;
        const card = document.getElementById(`card-${it.serial}`) || document.getElementById(`check-${it.serial}`);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });
          card.classList.add('playing-now');
          setTimeout(() => card.classList.remove('playing-now'), 2000);
        }
      }
    });
  }

  function bindToolbarEvents(scope) {
    const rootEl = scope || document;

    // Search Input
    const searchInput = rootEl.querySelector("#commands-search-input") || rootEl.querySelector("#native-commands-search-input");
    const searchClear = rootEl.querySelector("#search-clear-btn") || rootEl.querySelector("#native-commands-search-clear");
    if (searchInput && !searchInput._bound) {
      searchInput._bound = true;
      let timer = null;
      searchInput.addEventListener("input", (e) => {
        const val = e.target.value;
        if (searchClear) searchClear.style.display = val ? "block" : "none";
        clearTimeout(timer);
        timer = setTimeout(() => {
          searchQuery = val;
          renderList();
        }, 120);
      });
      if (searchClear) {
        searchClear.addEventListener("click", () => {
          searchInput.value = "";
          searchClear.style.display = "none";
          searchQuery = "";
          renderList();
        });
      }
    }

    // Display Modal Trigger and Close
    const displayBtn = rootEl.querySelector("#commands-display-btn") || rootEl.querySelector("#native-commands-display-btn");
    const displayModal = rootEl.querySelector("#commands-display-modal");
    const modalClose = rootEl.querySelector("#commands-modal-close");

    let activeUrduFont = "nastaleeq";
    try {
      activeUrduFont = localStorage.getItem("quran_urdu_font_preference") || "nastaleeq";
    } catch(e) {}

    function applyUrduFont(font) {
      activeUrduFont = font;
      try { localStorage.setItem("quran_urdu_font_preference", font); } catch(e) {}
      if (typeof document !== 'undefined') {
        document.body.classList.toggle("font-mode-naskh", font === "naskh");
      }
      rootEl.querySelectorAll(".segmented-pill-group[id*='urdu-font'] .segment-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.urduFont === font);
      });
      updateConfigPreview();
    }

    function updateConfigPreview() {
      const preview = rootEl.querySelector("#native-commands-config-preview") || rootEl.querySelector("#commands-config-preview");
      if (preview) {
        const viewLabel = activeView === "checklist" ? "Checklist" : (activeView === "collapsible" ? "Summary" : "Cards");
        const langLabel = activeLang === "ur" ? "Urdu" : (activeLang === "en" ? "English" : "Bilingual");
        const fontLabel = activeUrduFont === "naskh" ? "Naskh" : "Nastaleeq";
        preview.textContent = `${viewLabel} • ${langLabel} • ${fontLabel}`;
      }
    }

    if (displayBtn && displayModal && !displayBtn._bound) {
      displayBtn._bound = true;
      displayBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        displayModal.classList.add("open");
      });
      if (modalClose) {
        modalClose.addEventListener("click", () => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          displayModal.classList.remove("open");
        });
      }
      displayModal.addEventListener("click", (e) => {
        if (e.target === displayModal) {
          displayModal.classList.remove("open");
        }
      });
    }

    // Sort Select
    const sortSelect = rootEl.querySelector("#commands-sort-select") || rootEl.querySelector("#native-commands-sort-select");
    if (sortSelect && !sortSelect._bound) {
      sortSelect._bound = true;
      sortSelect.addEventListener("change", (e) => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        activeSortMode = e.target.value;
        updateConfigPreview();
        renderList();
      });
    }

    // Apply saved Urdu Font preference
    applyUrduFont(activeUrduFont);

    // Urdu Typography Font Filters
    rootEl.querySelectorAll(".segmented-pill-group[id*='urdu-font'] .segment-btn").forEach(btn => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        applyUrduFont(btn.dataset.urduFont);
      });
    });

    // View Mode Filters
    rootEl.querySelectorAll(".segmented-pill-group[id*='view-mode'] .segment-btn").forEach(btn => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        btn.parentElement.querySelectorAll(".segment-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeView = btn.dataset.view;
        updateConfigPreview();
        renderList();
      });
    });

    // Language Filters
    rootEl.querySelectorAll(".segmented-pill-group[id*='lang-filters'] .segment-btn").forEach(btn => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        btn.parentElement.querySelectorAll(".segment-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeLang = btn.dataset.lang;
        try { localStorage.setItem("quran_bidi_lang_order", activeLang); } catch(e) {}
        updateConfigPreview();
        renderList();
      });
    });

    // Polarity Filters
    rootEl.querySelectorAll(".segmented-pill-group[id*='polarity-filters'] .segment-btn").forEach(btn => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        btn.parentElement.querySelectorAll(".segment-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activePolarity = btn.dataset.polarity;
        renderList();
      });
    });

    // Category Ribbon Chips
    rootEl.querySelectorAll(".cat-filter-chip").forEach(btn => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        btn.parentElement.querySelectorAll(".cat-filter-chip").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.cat;
        renderList();
      });
    });

    // Audio Mini-Dock Buttons
    const miniDockPlay = rootEl.querySelector("#mini-dock-play-btn") || rootEl.querySelector("#native-mini-dock-play-btn");
    const miniDockPrev = rootEl.querySelector("#mini-dock-prev-btn") || rootEl.querySelector("#native-mini-dock-prev-btn");
    const miniDockNext = rootEl.querySelector("#mini-dock-next-btn") || rootEl.querySelector("#native-mini-dock-next-btn");
    const miniDockClose = rootEl.querySelector("#mini-dock-close-btn") || rootEl.querySelector("#native-mini-dock-close-btn");

    if (miniDockPlay && !miniDockPlay._bound) {
      miniDockPlay._bound = true;
      miniDockPlay.addEventListener("click", toggleAudioPlayback);
    }
    if (miniDockPrev && !miniDockPrev._bound) {
      miniDockPrev._bound = true;
      miniDockPrev.addEventListener("click", () => {
        if (currentlyPlayingIndex > 0) playAyahByIndex(currentlyPlayingIndex - 1);
      });
    }
    if (miniDockNext && !miniDockNext._bound) {
      miniDockNext._bound = true;
      miniDockNext.addEventListener("click", () => {
        if (currentlyPlayingIndex < currentFilteredItems.length - 1) playAyahByIndex(currentlyPlayingIndex + 1);
      });
    }
    if (miniDockClose && !miniDockClose._bound) {
      miniDockClose._bound = true;
      miniDockClose.addEventListener("click", () => {
        if (audioPlayer) audioPlayer.pause();
        const miniDock = document.getElementById("audio-mini-dock") || document.getElementById("native-commands-mini-dock");
        if (miniDock) miniDock.classList.remove("show");
        updatePlayButtons(false, -1);
      });
    }
  }

  return {
    init: function () {
      initData();
      const scope = document.getElementById("tab-commands") || document;
      bindToolbarEvents(scope);
      if (typeof window !== "undefined" && !window._commandsDisplayBound) {
        window._commandsDisplayBound = true;
        window.addEventListener("quran:display-changed", () => renderList());
      }
      renderList();
      initialized = true;
    },

    onTabActivated: function () {
      if (!initialized) {
        this.init();
      } else {
        renderList();
      }
      syncQuickScrubber();
      if (window.QuickScrubber) {
        window.QuickScrubber.show();
      }
    },

    syncQuickScrubber: syncQuickScrubber,
    playAyah: playAyahByIndex,
    toggleBookmark: toggleBookmark,
    jumpToAnalyzer: jumpToAnalyzer,
    formatWhatsApp: formatWhatsApp
  };
});
