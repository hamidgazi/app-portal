/**
 * Corpus Engine - Surah Navigator, Deep Ayah Analyzer, Thematic Graph & Mutashabihat
 * Client-Side Modular Reader with Zero-CORS Dynamic Script Loading
 */

class CorpusEngine {
  constructor() {
    this.surahsTelemetry = [];
    this.thematicGraph = [];
    this.exegeticalTopics = [];
    this.mutashabihat = [];
    this.waqfRules = [];
    this.paras = [];

    this.activeSurahId = 1;
    this.currentSurahData = null;
    this.surahFilterMode = "all"; // "all" | "makki" | "madani" | "length" | "order"
    this.surahSearchQuery = "";
    this.ayahViewMode = "compact"; // "compact" | "deep"
    this.showEnglish = true;
    this.showKanzulIman = true;
    this.showKanzulIrfan = false;
    this.showWordPills = false;
    this.thematicMode = "matalib"; // "matalib" | "sirat"
    this.thematicLimit = 80;
    this.thematicSearchQuery = "";
    this.mutashabihatFilter = "all"; // "all" | "refrains" | "parallels"
    this.mutashabihatQuery = "";
    this._ayahMap = null;
    this._ayahMapSource = null;
    this._resumeReady = false;
    this._trackerBound = false;
    this._focusBound = false;
  }

  hydrateCoreData() {
    if (window.QURAN_CORE_DATA) {
      this.surahsTelemetry = window.QURAN_CORE_DATA.surahsTelemetry || this.surahsTelemetry || [];
      this.thematicGraph = window.QURAN_CORE_DATA.thematicGraph || this.thematicGraph || [];
      this.exegeticalTopics = window.QURAN_EXEGETICAL_TOPICS || window.QURAN_CORE_DATA.exegeticalTopics || this.exegeticalTopics || [];
      this.mutashabihat = window.QURAN_CORE_DATA.mutashabihat || this.mutashabihat || [];
      this.waqfRules = window.QURAN_CORE_DATA.waqfRules || this.waqfRules || [];
      this.paras = window.QURAN_PARAS || window.QURAN_CORE_DATA.paras || this.paras || [];
    } else if (window.QURAN_BOOT_META) {
      this.surahsTelemetry = (this.surahsTelemetry && this.surahsTelemetry.length) ? this.surahsTelemetry : (window.QURAN_BOOT_META.surahsTelemetry || []);
      this.waqfRules = (this.waqfRules && this.waqfRules.length) ? this.waqfRules : (window.QURAN_BOOT_META.waqfRules || []);
      this.paras = (this.paras && this.paras.length) ? this.paras : (window.QURAN_PARAS || window.QURAN_BOOT_META.paras || []);
    }
    if ((!this.exegeticalTopics || this.exegeticalTopics.length === 0) && window.QURAN_EXEGETICAL_TOPICS && window.QURAN_EXEGETICAL_TOPICS.length) {
      this.exegeticalTopics = window.QURAN_EXEGETICAL_TOPICS;
    }
  }

  ensureStudyDataRendered() {
    this.hydrateCoreData();
    this.renderSurahNavigator();
    if ((this.thematicGraph && this.thematicGraph.length) || (this.exegeticalTopics && this.exegeticalTopics.length)) {
      this.renderThematicGraph();
    }
    if (this.mutashabihat && this.mutashabihat.length) {
      this.renderMutashabihat();
    }
    if (this.waqfRules && this.waqfRules.length) {
      this.renderWaqfRules();
    }
  }

  async init() {
    try {
      console.log("[CorpusEngine] Initializing corpus engine...");

      if (window.QURAN_CORE_DATA || window.QURAN_BOOT_META) {
        this.hydrateCoreData();
        console.log("[CorpusEngine] Loaded metadata (Zero-CORS)");
      } else {
        console.log("[CorpusEngine] Fetching metadata via HTTP...");
        const [sRes, tRes, eRes, mRes, wRes, pRes] = await Promise.all([
          fetch('data/quran_surah_telemetry.json').then(r => r.json()).catch(() => []),
          fetch('data/quran_thematic_graph.json').then(r => r.json()).catch(() => []),
          fetch('data/quran_exegetical_topics.json').then(r => r.json()).catch(() => []),
          fetch('data/quran_mutashabihat.json').then(r => r.json()).catch(() => []),
          fetch('data/quran_waqf_rules.json').then(r => r.json()).catch(() => []),
          fetch('data/quran_paras.json').then(r => r.json()).catch(() => [])
        ]);

        this.surahsTelemetry = sRes;
        this.thematicGraph = tRes;
        this.exegeticalTopics = (window.QURAN_EXEGETICAL_TOPICS && window.QURAN_EXEGETICAL_TOPICS.length) ? window.QURAN_EXEGETICAL_TOPICS : eRes;
        this.mutashabihat = mRes;
        this.waqfRules = wRes;
        this.paras = (window.QURAN_PARAS && window.QURAN_PARAS.length) ? window.QURAN_PARAS : pRes;
      }

      if ((!this.exegeticalTopics || this.exegeticalTopics.length === 0) && window.QURAN_EXEGETICAL_TOPICS && window.QURAN_EXEGETICAL_TOPICS.length) {
        this.exegeticalTopics = window.QURAN_EXEGETICAL_TOPICS;
      }

      this.renderSurahNavigator();
      this.populateSurahDropdown();
      this.populateParaDropdown();
      if ((this.thematicGraph && this.thematicGraph.length) || (this.exegeticalTopics && this.exegeticalTopics.length)) {
        this.renderThematicGraph();
      }
      if (this.mutashabihat && this.mutashabihat.length) {
        this.renderMutashabihat();
      }
      this.renderWaqfRules();
      this.setupSurahControls();
      this.setupParaControls();
      this.setupMutashabihatControls();
      this.setupStickyController();
      this.setupPickerModals();
      this.setupFontScaler();
      this.setupReadingTracker();
      this.setupFocusMode();
      this.syncFromGlobalDisplay();
      if (typeof window !== 'undefined') {
        window.addEventListener('quran:bookmarks-changed', () => this.syncAyahStarButtons());
      }

      if (typeof window !== 'undefined') {
        window.addEventListener('quran:display-changed', () => this.syncFromGlobalDisplay());
      }

      // Restore Last-Read position (or Surah Al-Fatihah 1:1 on first visit)
      let startSurah = 1;
      let startAyah = 1;
      try {
        const saved = JSON.parse(localStorage.getItem('quran_last_read') || '{}');
        if (saved.surah >= 1 && saved.surah <= 114) startSurah = saved.surah;
        if (saved.ayah >= 1) startAyah = saved.ayah;
      } catch (e) {}

      await this.loadSurah(startSurah);
      const hasDeepLink = /[?&]surah=/.test((window.location && window.location.search) || '');
      const bootHashTab = ((window.location && window.location.hash) || '').replace('#', '').split('?')[0];
      if (startAyah > 1 && typeof this.ensureAyahRendered === 'function') {
        this.ensureAyahRendered(startAyah);
        if (!hasDeepLink && (!bootHashTab || bootHashTab === 'ayahs')) {
          requestAnimationFrame(() => {
            const tabEl = document.getElementById('tab-ayahs');
            const targetEl = document.getElementById(`ayah-node-${startAyah}`);
            if (targetEl && tabEl && tabEl.classList.contains('active')) {
              // Instant jump (overrides CSS smooth scroll-behavior) so resume never animates from the top
              targetEl.scrollIntoView({ block: 'start', behavior: 'instant' });
              window.scrollBy({ top: -150, left: 0, behavior: 'instant' });
              targetEl.classList.add('reciting-active');
              setTimeout(() => targetEl.classList.remove('reciting-active'), 1800);
              this.updateReadingProgress(startAyah);
            }
          });
        }
      }
      setTimeout(() => { this._resumeReady = true; }, 900);

      console.log(`[CorpusEngine] Initialized with ${this.surahsTelemetry.length} Surahs and ${this.paras.length} Paras.`);
    } catch (err) {
      console.error("[CorpusEngine] Failed to initialize:", err);
    }
  }

  setupSurahControls() {
    const searchInput = document.getElementById("surah-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.surahSearchQuery = e.target.value.trim().toLowerCase();
        this.renderSurahNavigator();
      });
    }

    const filterBtns = document.querySelectorAll(".surah-filter-btn");
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.surahFilterMode = btn.dataset.filter;
        this.renderSurahNavigator();
      });
    });

    const surahSelect = document.getElementById("active-surah-select");
    if (surahSelect) {
      surahSelect.addEventListener("change", (e) => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        const sId = parseInt(e.target.value, 10);
        this.loadSurah(sId);
      });
    }

    const thematicSearch = document.getElementById("thematic-search-input");
    if (thematicSearch) {
      thematicSearch.addEventListener("input", (e) => {
        this.thematicSearchQuery = e.target.value.trim().toLowerCase();
        this.thematicLimit = 80;
        this.renderThematicGraph();
      });
    }

    const matalibBtn = document.getElementById("thematic-mode-matalib");
    const siratBtn = document.getElementById("thematic-mode-sirat");
    if (matalibBtn && siratBtn) {
      matalibBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.thematicMode = "matalib";
        matalibBtn.classList.add("active");
        siratBtn.classList.remove("active");
        this.thematicLimit = 80;
        this.renderThematicGraph();
      });
      siratBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.thematicMode = "sirat";
        siratBtn.classList.add("active");
        matalibBtn.classList.remove("active");
        this.thematicLimit = 80;
        this.renderThematicGraph();
      });
    }

    // Density Mode Buttons
    const btnCompact = document.getElementById("view-mode-compact");
    const btnDeep = document.getElementById("view-mode-deep");
    if (btnCompact && btnDeep) {
      btnCompact.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.setAyahViewMode("compact");
      });
      btnDeep.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.setAyahViewMode("deep");
      });
    }

    // Layer Toggles
    const setupToggle = (id, prop, chipId) => {
      const el = document.getElementById(id);
      const chip = document.getElementById(chipId);
      if (el) {
        el.addEventListener("change", (e) => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          this[prop] = e.target.checked;
          if (chip) chip.classList.toggle("active", e.target.checked);
          this.applyAyahLayerVisibility();
        });
      }
    };
    setupToggle("toggle-layer-en", "showEnglish", "chip-layer-en");
    setupToggle("toggle-layer-ki", "showKanzulIman", "chip-layer-ki");
    setupToggle("toggle-layer-kr", "showKanzulIrfan", "chip-layer-kr");
    setupToggle("toggle-layer-words", "showWordPills", "chip-layer-words");

    const chkTajweed = document.getElementById("toggle-layer-tajweed");
    const chipTajweed = document.getElementById("chip-layer-tajweed");
    if (chkTajweed) {
      if (window.TajweedEngine) {
        chkTajweed.checked = window.TajweedEngine.isEnabled;
        if (chipTajweed) chipTajweed.classList.toggle("active", window.TajweedEngine.isEnabled);
      }
      chkTajweed.addEventListener("change", (e) => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        if (window.TajweedEngine) {
          window.TajweedEngine.isEnabled = e.target.checked;
          try { localStorage.setItem('quran_tajweed_enabled', String(e.target.checked)); } catch(err) {}
          window.TajweedEngine.updateContainerClass();
        }
        if (chipTajweed) chipTajweed.classList.toggle("active", e.target.checked);
      });
    }
  }

  setupParaControls() {
    const select = document.getElementById("active-para-select");
    if (select) {
      select.addEventListener("change", (e) => {
        const pNum = parseInt(e.target.value, 10);
        if (pNum) this.jumpToPara(pNum);
      });
    }

    // Delegated click listener for any .jump-to-para-btn across the DOM
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".jump-to-para-btn");
      if (btn && btn.dataset.para) {
        e.stopPropagation();
        const pNum = parseInt(btn.dataset.para, 10);
        if (pNum) this.jumpToPara(pNum);
      }
    });
  }

  syncFromGlobalDisplay() {
    let mode = 'ki_en';
    try {
      mode = (window.DisplaySettings && window.DisplaySettings.getTranslationMode()) ||
             localStorage.getItem('quran_translation_mode') || 'ki_en';
    } catch (e) {}
    if (mode === 'ki_only') {
      this.showKanzulIman = true; this.showKanzulIrfan = false; this.showEnglish = false;
    } else if (mode === 'kr_only') {
      this.showKanzulIman = false; this.showKanzulIrfan = true; this.showEnglish = false;
    } else if (mode === 'en_only') {
      this.showKanzulIman = false; this.showKanzulIrfan = false; this.showEnglish = true;
    } else if (mode === 'all3') {
      this.showKanzulIman = true; this.showKanzulIrfan = true; this.showEnglish = true;
    } else {
      this.showKanzulIman = true; this.showKanzulIrfan = false; this.showEnglish = true;
    }
    const chkEn = document.getElementById("toggle-layer-en");
    const chkKi = document.getElementById("toggle-layer-ki");
    const chkKr = document.getElementById("toggle-layer-kr");
    if (chkEn) chkEn.checked = this.showEnglish;
    if (chkKi) chkKi.checked = this.showKanzulIman;
    if (chkKr) chkKr.checked = this.showKanzulIrfan;
    document.getElementById("chip-layer-en")?.classList.toggle("active", this.showEnglish);
    document.getElementById("chip-layer-ki")?.classList.toggle("active", this.showKanzulIman);
    document.getElementById("chip-layer-kr")?.classList.toggle("active", this.showKanzulIrfan);
    this.applyAyahLayerVisibility();
  }

  setAyahViewMode(mode) {
    this.ayahViewMode = mode;
    const btnCompact = document.getElementById("view-mode-compact");
    const btnDeep = document.getElementById("view-mode-deep");
    const container = document.getElementById("ayahs-list-container");

    if (mode === "compact") {
      if (btnCompact) btnCompact.classList.add("active");
      if (btnDeep) btnDeep.classList.remove("active");
      if (container) container.classList.add("compact-mode");
      if (container) container.classList.remove("deep-mode");
      this.showWordPills = false;
      this.syncFromGlobalDisplay();
    } else {
      if (btnCompact) btnCompact.classList.remove("active");
      if (btnDeep) btnDeep.classList.add("active");
      if (container) container.classList.remove("compact-mode");
      if (container) container.classList.add("deep-mode");
      this.showEnglish = true;
      this.showKanzulIman = true;
      this.showKanzulIrfan = true;
      this.showWordPills = true;
    }

    // Sync UI elements
    const chkEn = document.getElementById("toggle-layer-en");
    const chkKi = document.getElementById("toggle-layer-ki");
    const chkKr = document.getElementById("toggle-layer-kr");
    const chkWords = document.getElementById("toggle-layer-words");
    if (chkEn) chkEn.checked = this.showEnglish;
    if (chkKi) chkKi.checked = this.showKanzulIman;
    if (chkKr) chkKr.checked = this.showKanzulIrfan;
    if (chkWords) chkWords.checked = this.showWordPills;

    const chipEn = document.getElementById("chip-layer-en");
    const chipKi = document.getElementById("chip-layer-ki");
    const chipKr = document.getElementById("chip-layer-kr");
    const chipWords = document.getElementById("chip-layer-words");
    if (chipEn) chipEn.classList.toggle("active", this.showEnglish);
    if (chipKi) chipKi.classList.toggle("active", this.showKanzulIman);
    if (chipKr) chipKr.classList.toggle("active", this.showKanzulIrfan);
    if (chipWords) chipWords.classList.toggle("active", this.showWordPills);

    this.applyAyahLayerVisibility();
  }

  applyAyahLayerVisibility() {
    const container = document.getElementById("ayahs-list-container");
    if (!container) return;

    container.querySelectorAll(".trans-layer-en").forEach(el => {
      el.style.display = this.showEnglish ? "flex" : "none";
    });
    container.querySelectorAll(".trans-layer-ki").forEach(el => {
      el.style.display = this.showKanzulIman ? "flex" : "none";
    });
    container.querySelectorAll(".trans-layer-kr").forEach(el => {
      el.style.display = this.showKanzulIrfan ? "flex" : "none";
    });
    container.querySelectorAll(".ayah-words-pills-container").forEach(el => {
      el.style.display = this.showWordPills ? "flex" : "none";
    });
    if (this.showWordPills) {
      container.querySelectorAll('.ayah-words-pills-container[data-hydrated="0"]').forEach(el => {
        this.hydrateDrawer('words', parseInt(String(el.id).replace('words-box-', ''), 10));
      });
    }
  }

  populateSurahDropdown() {
    const select = document.getElementById("active-surah-select");
    if (!select) return;

    let html = "";
    this.surahsTelemetry.forEach(s => {
      html += `<option value="${s.id}">${s.id}. ${s.name_roman} (${s.name_ar}) - ${s.total_ayat} Ayat</option>`;
    });
    select.innerHTML = html;
  }

  populateParaDropdown() {
    const select = document.getElementById("active-para-select");
    if (!select) return;
    const list = (this.paras && this.paras.length) ? this.paras : (window.QURAN_PARAS || []);
    let html = "";
    list.forEach(p => {
      html += `<option value="${p.para}">Para ${p.para}: ${p.name_roman} (${p.name_ar}) - Starts ${p.start_surah}:${p.start_ayah}</option>`;
    });
    select.innerHTML = html;
  }

  getParaForAyah(surahId, ayahNumber) {
    const list = (this.paras && this.paras.length) ? this.paras : (window.QURAN_PARAS || []);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (surahId < p.start_surah || surahId > p.end_surah) continue;
      if (surahId === p.start_surah && ayahNumber < p.start_ayah) continue;
      if (surahId === p.end_surah && ayahNumber > p.end_ayah) continue;
      return p;
    }
    return { para: 1, name_ar: "الم", name_roman: "Alif Lam Meem", start_surah: 1, start_ayah: 1, total_ayat: 148 };
  }

  getParasForSurah(surahId) {
    const list = (this.paras && this.paras.length) ? this.paras : (window.QURAN_PARAS || []);
    return list.filter(p => p.surahs && p.surahs.includes(surahId));
  }

  jumpToPara(paraNumber) {
    const list = (this.paras && this.paras.length) ? this.paras : (window.QURAN_PARAS || []);
    const p = list.find(item => item.para === paraNumber);
    if (!p) return;
    if (window.AudioSFX) window.AudioSFX.playTab();
    const paraSelect = document.getElementById("active-para-select");
    if (paraSelect) paraSelect.value = p.para;
    this.jumpToAyah(p.start_surah, p.start_ayah);
  }

  renderSurahNavigator() {
    const container = document.getElementById("surah-grid-container");
    if (!container) return;

    let list = [...this.surahsTelemetry];

    if (this.surahFilterMode === "makki") {
      list = list.filter(s => (s.place || "").toLowerCase().includes("makki") || /مک|مك/.test(s.place || ""));
    } else if (this.surahFilterMode === "madani") {
      list = list.filter(s => (s.place || "").toLowerCase().includes("madani") || /مدن/.test(s.place || ""));
    } else if (this.surahFilterMode === "length") {
      list.sort((a, b) => b.total_words - a.total_words);
    } else if (this.surahFilterMode === "order") {
      list.sort((a, b) => a.revelation_order - b.revelation_order);
    }

    if (this.surahSearchQuery) {
      const q = this.surahSearchQuery.replace(/-/g, ' ');
      list = list.filter(s => {
        const rName = (s.name_roman || '').toLowerCase().replace(/-/g, ' ');
        return rName.includes(q) ||
               (s.name_ar && s.name_ar.includes(this.surahSearchQuery)) ||
               String(s.id) === this.surahSearchQuery ||
               String(s.revelation_order) === this.surahSearchQuery;
      });
    }

    let html = "";
    if (list.length === 0) {
      html = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-dim);">No Surahs match your query.</div>`;
    } else {
      list.forEach(s => {
        const isMakki = (s.place || "").toLowerCase().includes("makki") || /مک|مك/.test(s.place || "");
        html += `
          <div class="surah-card" data-surah="${s.id}">
            <div class="surah-card-header">
              <div class="surah-num-badge">${s.id}</div>
              <div class="surah-titles">
                <div class="surah-name-roman">${s.name_roman}</div>
                <span class="surah-type-badge ${isMakki ? 'makki' : 'madani'}">${isMakki ? 'Makki' : 'Madani'} • Rev #${s.revelation_order}</span>
              </div>
              <div class="surah-name-arabic">${s.name_ar}</div>
            </div>

            <div class="surah-stats-row">
              <div class="surah-stat-col">
                <div class="stat-title">Verses</div>
                <div class="stat-number">${s.total_ayat}</div>
              </div>
              <div class="surah-stat-col">
                <div class="stat-title">Words</div>
                <div class="stat-number">${s.total_words.toLocaleString()}</div>
              </div>
              <div class="surah-stat-col">
                <div class="stat-title">TTR %</div>
                <div class="stat-number" style="color: #34d399;">${s.lexical_diversity_ttr}%</div>
              </div>
            </div>

            <div class="surah-top-words">
              <span class="stat-title" style="margin-right: 4px;">Top Vocab:</span>
              ${(s.top_10_words || []).slice(0, 4).map(w => `<span class="top-word-chip">${w.word} (${w.count})</span>`).join("")}
            </div>
          </div>
        `;
      });
    }

    container.innerHTML = html;

    container.querySelectorAll(".surah-card").forEach(card => {
      card.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        const sId = parseInt(card.dataset.surah, 10);
        this.jumpToAyah(sId, 1);
      });
    });
  }

  async loadSurah(surahId) {
    try {
      this.activeSurahId = surahId;
      try {
        const prevRead = JSON.parse(localStorage.getItem('quran_last_read') || '{}');
        const keepAyah = (prevRead.surah === (parseInt(surahId, 10) || 1) && prevRead.ayah > 0) ? prevRead.ayah : 1;
        localStorage.setItem('quran_last_read', JSON.stringify({ surah: parseInt(surahId, 10) || 1, ayah: keepAyah }));
      } catch (e) {}
      const select = document.getElementById("active-surah-select");
      if (select) select.value = surahId;
      const stickySelect = document.getElementById("sticky-surah-select");
      if (stickySelect) stickySelect.value = surahId;

      const sName = String(surahId).padStart(3, '0');

      // 1. Check if already loaded in memory under any namespace
      let loaded = (window.QURAN_SURAHS && window.QURAN_SURAHS[surahId]) ||
                   window[`SURAH_${sName}_DATA`] ||
                   window[`SURAH_${surahId}_DATA`];
      if (loaded) {
        window.QURAN_SURAHS = window.QURAN_SURAHS || {};
        window.QURAN_SURAHS[surahId] = loaded;
        this.currentSurahData = loaded;
        this.renderAyahAnalyzer();
        return;
      }

      // 2. Dynamic Zero-CORS script injection (works over HTTP/SW Cache & file:// with zero 404s)
      try {
        const jsSrc = `data/surahs_js/${sName}.js?v=5.2.0`;
        if (window.QuranBundleLoader && typeof window.QuranBundleLoader.loadScript === "function") {
          await window.QuranBundleLoader.loadScript(jsSrc);
        } else {
          await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = jsSrc;
            script.onload = () => resolve();
            script.onerror = (err) => reject(err);
            document.head.appendChild(script);
          });
        }
        const loadedScriptData = (window.QURAN_SURAHS && window.QURAN_SURAHS[surahId]) ||
                                 window[`SURAH_${sName}_DATA`] ||
                                 window[`SURAH_${surahId}_DATA`];
        if (loadedScriptData) {
          window.QURAN_SURAHS = window.QURAN_SURAHS || {};
          window.QURAN_SURAHS[surahId] = loadedScriptData;
          this.currentSurahData = loadedScriptData;
          this.renderAyahAnalyzer();
          return;
        }
      } catch (scriptErr) {
        // Fall through to JSON fallback if needed
      }

      // 3. Legacy HTTP JSON fallback (local dev environments)
      if (window.location.protocol.startsWith("http")) {
        const filename = `${sName}.json`;
        const res = await fetch(`data/surahs/${filename}`);
        if (res.ok) {
          this.currentSurahData = await res.json();
          window.QURAN_SURAHS = window.QURAN_SURAHS || {};
          window.QURAN_SURAHS[surahId] = this.currentSurahData;
          this.renderAyahAnalyzer();
          return;
        }
      }
      throw new Error(`Surah ${surahId} not found in Zero-CORS script or JSON.`);

    } catch (err) {
      console.error(`Failed to load Surah ${surahId}:`, err);
    }
  }

  jumpToAyah(surahId, ayahNumber) {
    try {
      localStorage.setItem('quran_last_read', JSON.stringify({ surah: surahId, ayah: ayahNumber || 1 }));
    } catch (e) {}
    if (window.switchAppTab) {
      window.switchAppTab("ayahs");
    }
    this.loadSurah(surahId).then(() => {
      setTimeout(() => {
        this.ensureAyahRendered(ayahNumber);
        const target = document.getElementById(`ayah-node-${ayahNumber}`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.style.borderColor = "var(--border-focus)";
          target.style.boxShadow = "0 0 25px rgba(16, 185, 129, 0.4)";
          setTimeout(() => {
            target.style.borderColor = "";
            target.style.boxShadow = "";
          }, 2500);
        }
      }, 150);
    });
  }

  cleanTafsirHtml(text) {
    if (!text || typeof text !== "string") return "";
    return text
      .replace(/\/\*\s*Style Definitions\s*\*\/[\s\S]*?\{[\s\S]*?\}/g, "")
      .replace(/(?:table|p|span|div|a|li)\.Mso\w*\s*\{[^}]*\}/g, "")
      .replace(/@page\s*\{[^}]*\}/g, "")
      .replace(/@font-face\s*\{[^}]*\}/g, "")
      .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/g, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/mso-[a-zA-Z0-9\-]+:[^;"]+;?/g, "")
      .trim();
  }

  renderAyahAnalyzer() {
    const headerContainer = document.getElementById("active-surah-meta-banner");
    const ayatContainer = document.getElementById("ayahs-list-container");
    if (!this.currentSurahData || !ayatContainer) return;

    const s = this.currentSurahData;
    const isMakki = (s.place || "").toLowerCase().includes("makki") || /مک|مك/.test(s.place || "");

    const surahParas = this.getParasForSurah(s.surah_id);
    let paraSpanText = "";
    if (surahParas.length === 1) {
      paraSpanText = `Para ${surahParas[0].para} (${surahParas[0].name_roman} • ${surahParas[0].name_ar})`;
    } else if (surahParas.length > 1) {
      paraSpanText = `Paras ${surahParas[0].para}–${surahParas[surahParas.length - 1].para}`;
    }

    const paraSelect = document.getElementById("active-para-select");
    if (paraSelect && surahParas.length > 0) {
      paraSelect.value = surahParas[0].para;
    }

    // Update Glass Picker Triggers in header
    const sBadge = document.getElementById("current-surah-badge");
    const sTitle = document.getElementById("current-surah-title");
    const sAr = document.getElementById("current-surah-arabic");
    const sMeta = document.getElementById("current-surah-meta");
    if (sBadge) sBadge.textContent = s.surah_id;
    if (sTitle) sTitle.textContent = s.name_roman;
    if (sAr) sAr.textContent = s.name_ar;
    if (sMeta) sMeta.textContent = `${s.total_ayat} Ayat • ${isMakki ? 'Makki' : 'Madani'}`;
    const stickySel = document.getElementById("sticky-surah-select");
    if (stickySel) stickySel.value = s.surah_id;

    const pBadge = document.getElementById("current-para-badge");
    const pTitle = document.getElementById("current-para-title");
    const pAr = document.getElementById("current-para-arabic");
    const pMeta = document.getElementById("current-para-meta");
    if (surahParas.length > 0) {
      const firstP = surahParas[0];
      const fullP = (this.paras && this.paras.find(p => p.para === firstP.para)) || firstP;
      if (pBadge) pBadge.textContent = fullP.para;
      if (pTitle) pTitle.textContent = `Para ${fullP.para}`;
      if (pAr) pAr.textContent = fullP.name_ar;
      if (pMeta) pMeta.textContent = `${fullP.total_ayat || 148} Ayat`;
    }

    try {
      const prev = JSON.parse(localStorage.getItem('quran_last_read') || '{}');
      if (prev.surah !== s.surah_id) {
        localStorage.setItem('quran_last_read', JSON.stringify({ surah: s.surah_id, ayah: 1 }));
      }
    } catch (e) {}

    if (headerContainer) {
      const quickSurahs = [
        { id: 18, label: "Al-Kahf" },
        { id: 36, label: "Yaseen" },
        { id: 55, label: "Ar-Rahman" },
        { id: 67, label: "Al-Mulk" }
      ];
      const showBismillah = Number(s.surah_id) !== 9;
      const playSvg = window.AtelierIcons ? window.AtelierIcons.icon('play', 12) : '▶';
      headerContainer.innerHTML = `
        <div class="surah-atelier-card">
          ${showBismillah ? `
            <div class="surah-bismillah-crest" dir="rtl" aria-label="Bismillahir Rahmanir Rahim">
              <span class="crest-ornament" aria-hidden="true"></span>
              <span class="crest-calligraphy">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ</span>
              <span class="crest-ornament crest-right" aria-hidden="true"></span>
            </div>
          ` : ''}
          <div class="surah-banner-compact-row editorial-quick-strip">
            <div class="surah-editorial-meta">
              <span class="surah-ar-caption">${s.name_ar}</span>
              <span class="surah-facts-muted">${isMakki ? 'Makki' : 'Madani'} &middot; Revelation #${s.revelation_order} &middot; ${s.total_ayat} Verses${paraSpanText ? ' &middot; <span class="surah-banner-para">' + paraSpanText + '</span>' : ''}</span>
            </div>
            <div class="surah-quick-utilities">
              <div class="surah-quick-chips" aria-label="Popular Chapters">
                ${quickSurahs.map(q => `<button type="button" class="surah-quick-chip ${s.surah_id === q.id ? 'active' : ''}" onclick="window.CorpusEngine && window.CorpusEngine.loadSurah(${q.id})">${q.label}</button>`).join('')}
              </div>
              <button type="button" class="surah-play-btn" onclick="window.AudioTartilCompanion && window.AudioTartilCompanion.play(${s.surah_id}, 1)" title="Play Surah from Ayah 1">
                ${playSvg} <span>Play Surah</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    // Mount Tajweed Legend if Tajweed Engine is present
    const legendMount = document.getElementById("tajweed-legend-mount");
    if (legendMount && window.TajweedEngine && !legendMount.hasChildNodes()) {
      legendMount.innerHTML = window.TajweedEngine.renderLegend();
    }

    // Progressive Chunk Virtualization: Render initial 30 ayat in <15ms
    this.renderedAyatCount = 0;
    const CHUNK_SIZE = 30;
    this.renderAyahBatch(0, CHUNK_SIZE);

    // Single Container Event Delegation: eliminates thousands of redundant event listeners
    this.setupAyatContainerDelegation(ayatContainer);
    this._ayahMap = null;
    this.updateReadingProgress(1);

    // Initialize or update Universal Edge QuickScrubber ONLY if ayahs tab is active
    const tabAyahs = typeof document !== 'undefined' ? document.getElementById('tab-ayahs') : null;
    const isAyahsActive = tabAyahs && tabAyahs.classList.contains('active');
    if (isAyahsActive) {
      this.syncQuickScrubber();
    }
  }

  syncQuickScrubber() {
    if (!window.QuickScrubber) return;
    const s = this.currentSurahData || (this.surahsTelemetry && this.surahsTelemetry.find(item => item.id === (this.activeSurahId || 1))) || {
      surah_id: this.activeSurahId || 1,
      name_roman: "Al-Fatihah",
      name_ar: "الفاتحة",
      total_ayat: 7
    };
    if (!s) return;
    const sId = s.surah_id || s.id || this.activeSurahId || 1;
    const sName = s.name_roman || `Surah ${sId}`;
    const sAr = s.name_ar || "";
    const totalAyat = s.total_ayat || (s.ayat ? s.ayat.length : (this.currentSurahData && this.currentSurahData.ayat ? this.currentSurahData.ayat.length : 7));

    window.QuickScrubber.init({
      context: "ayahs",
      containerId: "ayahs-list-container",
      itemSelector: ".ayah-card",
      totalItems: totalAyat,
      unitName: "ayat",
      modalTitle: `Jump to Ayah • Surah ${sName}`,
      getItemLabel: (idx) => ({
        title: `Ayah ${sId}:${idx}`,
        subtitle: `Surah ${sName} (${sAr})`
      }),
      onJump: (targetAyahNum) => {
        this.ensureAyahRendered(targetAyahNum);
        const targetNode = document.getElementById(`ayah-node-${targetAyahNum}`);
        if (targetNode) {
          targetNode.scrollIntoView({ behavior: "smooth", block: "start" });
          targetNode.classList.add("reciting-active");
          setTimeout(() => targetNode.classList.remove("reciting-active"), 2000);
        }
      }
    });
  }

  buildWordsInnerHtml(a) {
    return (a.words || []).map(w => `
            <button type="button" class="word-pill" data-token="${String(w.token || '').replace(/"/g, '&quot;')}" data-clean="${String(w.clean || '').replace(/"/g, '&quot;')}" title="Word #${w.index}: ${w.clean} • Click to inspect meaning & root">
              <span class="pill-ar">${w.token}</span>
              <span class="pill-idx">#${w.index}</span>
            </button>
          `).join("");
  }

  buildCompareInnerHtml(a) {
    return `
          <div class="compare-col">
            <div class="compare-header">
              <span class="compare-author">امام احمد رضا خان</span>
              <span class="compare-badge gold">کنز الایمان</span>
            </div>
            <div class="compare-text urdu" dir="rtl">
              ${a.translation_urdu_kanzul_iman || '<span class="text-dim">ترجمہ دستیاب نہیں</span>'}
            </div>
          </div>
          <div class="compare-col">
            <div class="compare-header">
              <span class="compare-author">مفتی محمد قاسم قادری</span>
              <span class="compare-badge green">کنز العرفان</span>
            </div>
            <div class="compare-text urdu" dir="rtl">
              ${a.translation_urdu_kanzul_irfan || '<span class="text-dim">ترجمہ دستیاب نہیں</span>'}
            </div>
          </div>
          <div class="compare-col">
            <div class="compare-header">
              <span class="compare-author">Saheeh International</span>
              <span class="compare-badge blue">English</span>
            </div>
            <div class="compare-text english" dir="ltr">
              ${a.translation_english || '<span class="text-dim">Translation not available</span>'}
            </div>
          </div>
        `;
  }

  getAyahObject(ayahNum) {
    const s = this.currentSurahData;
    if (!s || !s.ayat) return null;
    if (!this._ayahMap || this._ayahMapSource !== s) {
      this._ayahMap = new Map();
      this._ayahMapSource = s;
      for (let i = 0; i < s.ayat.length; i++) {
        const a = s.ayat[i];
        const n = (a.number !== undefined) ? a.number : a.ayatNumber;
        this._ayahMap.set(n, a);
      }
    }
    return this._ayahMap.get(ayahNum) || null;
  }

  hydrateDrawer(kind, ayahNum) {
    const prefix = { words: 'words-box-', compare: 'compare-box-', tafsir: 'tafsir-box-' }[kind];
    if (!prefix || !ayahNum) return null;
    const el = document.getElementById(`${prefix}${ayahNum}`);
    if (!el || el.getAttribute('data-hydrated') === '1') return el;
    const a = this.getAyahObject(ayahNum);
    if (!a) return el;
    if (kind === 'words') {
      el.innerHTML = this.buildWordsInnerHtml(a);
    } else if (kind === 'compare') {
      el.innerHTML = this.buildCompareInnerHtml(a);
    } else {
      el.innerHTML = this.cleanTafsirHtml(a.tafseer_sirat_ul_jinan);
    }
    el.setAttribute('data-hydrated', '1');
    return el;
  }

  // --- Verse Bookmarks (Unified Study Vault source: quran_ayahs_starred) ---
  getStarredAyat() {
    try {
      const raw = JSON.parse(localStorage.getItem('quran_ayahs_starred') || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  isAyahStarred(surahId, ayahNum) {
    return this.getStarredAyat().includes(`${surahId}:${ayahNum}`);
  }

  toggleAyahStar(surahId, ayahNum) {
    const key = `${surahId}:${ayahNum}`;
    let list = this.getStarredAyat();
    const nowStarred = !list.includes(key);
    if (nowStarred) list.push(key);
    else list = list.filter(k => k !== key);
    try { localStorage.setItem('quran_ayahs_starred', JSON.stringify(list)); } catch (e) {}
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('quran:bookmarks-changed', { detail: { kind: 'ayah', key, starred: nowStarred } }));
    }
    if (window.AppToast) window.AppToast.show(nowStarred ? `Verse ${key} bookmarked` : `Bookmark removed for ${key}`, nowStarred ? 'success' : 'info');
    return nowStarred;
  }

  syncAyahStarButtons() {
    document.querySelectorAll('#ayahs-list-container .toggle-ayah-star-btn').forEach(btn => {
      const starred = this.isAyahStarred(btn.dataset.surah, btn.dataset.ayah);
      btn.classList.toggle('starred', starred);
      btn.setAttribute('aria-pressed', starred ? 'true' : 'false');
      btn.innerHTML = window.AtelierIcons ? window.AtelierIcons.icon(starred ? 'starFilled' : 'star', 14) : (starred ? '★' : '☆');
    });
  }

  copyAyahLink(surahId, ayahNum) {
    const base = `${window.location.origin || ''}${window.location.pathname || ''}`;
    const url = `${base}?surah=${surahId}&ayah=${ayahNum}#ayahs`;
    const done = () => { if (window.AppToast) window.AppToast.show(`Verse link ${surahId}:${ayahNum} copied`, 'success'); };
    if (navigator.share && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '')) {
      navigator.share({ title: `Quran ${surahId}:${ayahNum}`, url }).catch(() => {});
      return url;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => {
        if (window.AppToast) window.AppToast.show(url);
      });
    } else if (window.AppToast) {
      window.AppToast.show(url);
    }
    return url;
  }

  // --- Scroll-Synced Reading Continuity & Progress ---
  updateReadingProgress(ayahNum) {
    const fill = document.getElementById('reader-progress-fill');
    const total = this.currentSurahData && this.currentSurahData.ayat ? this.currentSurahData.ayat.length : 0;
    if (!fill || !total) return;
    const pct = Math.max(0, Math.min(100, (ayahNum / total) * 100));
    fill.style.width = `${pct.toFixed(1)}%`;
    const bar = document.getElementById('reader-progress-bar');
    if (bar) bar.setAttribute('data-ayah', `${ayahNum}/${total}`);
  }

  setupReadingTracker() {
    if (this._trackerBound || typeof window === 'undefined') return;
    this._trackerBound = true;
    let ticking = false;
    let saveTimer = null;
    const update = () => {
      ticking = false;
      const tab = document.getElementById('tab-ayahs');
      if (!tab || !tab.classList.contains('active') || !this.currentSurahData) return;
      const y = Math.min(220, Math.round(window.innerHeight * 0.3));
      const el = document.elementFromPoint(Math.round(window.innerWidth / 2), y);
      const card = el && el.closest ? el.closest('.ayah-card') : null;
      if (!card) return;
      const ayah = parseInt(card.dataset.ayah, 10);
      const surah = parseInt(card.dataset.surah, 10);
      if (!ayah || !surah) return;
      this.updateReadingProgress(ayah);
      if (!this._resumeReady) return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        try { localStorage.setItem('quran_last_read', JSON.stringify({ surah, ayah, updatedAt: Date.now() })); } catch (e) {}
      }, 400);
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  // --- Distraction-Free Mushaf Focus Mode ---
  toggleFocusMode(force) {
    if (typeof document === 'undefined') return false;
    const on = (typeof force === 'boolean') ? force : !document.body.classList.contains('reader-focus-mode');
    document.body.classList.toggle('reader-focus-mode', on);
    const btn = document.getElementById('reader-focus-toggle');
    if (btn) {
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (window.AudioSFX && typeof window.AudioSFX.playClick === 'function') window.AudioSFX.playClick();
    return on;
  }

  setupFocusMode() {
    if (this._focusBound || typeof document === 'undefined') return;
    this._focusBound = true;
    const btn = document.getElementById('reader-focus-toggle');
    const pill = document.getElementById('exit-focus-mode-pill');
    if (btn) btn.addEventListener('click', () => this.toggleFocusMode());
    if (pill) pill.addEventListener('click', () => this.toggleFocusMode(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('reader-focus-mode')) {
        this.toggleFocusMode(false);
      }
    });
  }

  buildSingleAyahHtml(a, s) {
    const p = this.getParaForAyah(s.surah_id, a.number);
    const tajweedParsed = window.TajweedEngine ? window.TajweedEngine.parse(a.arabic) : a.arabic;
    const arabicFormatted = window.WaqfEngine ? window.WaqfEngine.formatArabicWithStopSigns(tajweedParsed, a.number) : tajweedParsed;
    const icPlay = window.AtelierIcons ? window.AtelierIcons.icon('play', 14) : '▶';
    const icBook = window.AtelierIcons ? window.AtelierIcons.icon('bookTafsir', 14) : '📖';
    const icDots = window.AtelierIcons ? window.AtelierIcons.icon('moreDots', 15) : '⋯';
    const isStarred = this.isAyahStarred(s.surah_id, a.number);
    const icStar = window.AtelierIcons ? window.AtelierIcons.icon(isStarred ? 'starFilled' : 'star', 14) : (isStarred ? '★' : '☆');
    const wordsInner = this.showWordPills ? this.buildWordsInnerHtml(a) : '';
    return `
      <div class="ayah-card ${this.ayahViewMode === 'compact' ? 'compact-card' : ''}" id="ayah-node-${a.number}" data-surah="${s.surah_id}" data-ayah="${a.number}" data-serial="${a.number}">
        <div class="ayah-card-meta">
          <div class="ayah-meta-left">
            <span class="ayah-badge ayah-medallion-badge" title="${a.word_count} words in this verse">${s.surah_id}:${a.number}</span>
            <span class="para-badge jump-to-para-btn" data-para="${p.para}" title="Para ${p.para}: ${p.name_ar} (${p.name_roman}) • Click to jump to start of Para">Para ${p.para}</span>
          </div>
          <div class="ayah-meta-actions card-icon-rail">
            <button type="button" class="card-icon-btn ayah-tool-btn play-ayah-audio-btn" data-surah="${s.surah_id}" data-ayah="${a.number}" title="Recite Ayah" aria-label="Recite Ayah">
              ${icPlay}
            </button>
            ${a.tafseer_sirat_ul_jinan ? `
              <button type="button" class="card-icon-btn ayah-tool-btn toggle-ayah-tafsir-btn" data-target="tafsir-box-${a.number}" title="Toggle Tafsir Sirat-ul-Jinan" aria-label="Toggle Tafsir">
                ${icBook}
              </button>
            ` : ''}
            <button type="button" class="card-icon-btn ayah-tool-btn toggle-ayah-star-btn ${isStarred ? 'starred' : ''}" data-surah="${s.surah_id}" data-ayah="${a.number}" title="Bookmark Verse" aria-label="Bookmark Verse" aria-pressed="${isStarred ? 'true' : 'false'}">
              ${icStar}
            </button>
            <div class="card-overflow-wrap">
              <button type="button" class="card-icon-btn card-overflow-trigger" title="More Verse Actions" aria-label="More actions" aria-expanded="false">
                ${icDots}
              </button>
              <div class="card-overflow-menu" role="menu">
                <button type="button" class="overflow-item ayah-tool-btn toggle-ayah-compare-btn" data-target="compare-box-${a.number}">
                  <span>⚖️ Compare Translations</span>
                </button>
                <button type="button" class="overflow-item ayah-tool-btn toggle-ayah-words-btn" data-target="words-box-${a.number}">
                  <span>🔤 Word Breakdown (${a.word_count})</span>
                </button>
                <button type="button" class="overflow-item ayah-tool-btn open-notebook-btn" data-surah="${s.surah_id}" data-ayah="${a.number}">
                  <span>✍ Add Study Note</span>
                </button>
                <button type="button" class="overflow-item ayah-tool-btn copy-ayah-link-btn" data-surah="${s.surah_id}" data-ayah="${a.number}">
                  <span>🔗 Copy Direct Verse Link</span>
                </button>
                <button type="button" class="overflow-item ayah-tool-btn copy-ayah-btn" data-arabic="${encodeURIComponent(a.arabic)}">
                  <span>📋 Copy Verse</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="ayah-arabic-text">${arabicFormatted}</div>

        <div class="ayah-words-pills-container" id="words-box-${a.number}" data-hydrated="${this.showWordPills ? '1' : '0'}" style="${this.showWordPills ? 'display:flex;' : 'display:none;'}">${wordsInner}</div>

        <!-- Comparative Multi-Translation Split Drawer (lazy-hydrated on first open) -->
        <div class="comparative-drawer-grid" id="compare-box-${a.number}" data-hydrated="0" style="display:none;"></div>

        <div class="translations-block">
          ${a.translation_english ? `
            <div class="translation-item trans-layer-en" dir="ltr" style="${this.showEnglish ? 'display:flex;' : 'display:none;'}">
              <span class="compact-trans-tag en">EN</span>
              <div class="trans-text english">${a.translation_english}</div>
            </div>
          ` : ''}

          ${a.translation_urdu_kanzul_iman ? `
            <div class="translation-item trans-layer-ki" dir="rtl" style="${this.showKanzulIman ? 'display:flex;' : 'display:none;'}">
              <span class="compact-trans-tag ur-ki">کنز الایمان</span>
              <div class="trans-text urdu" dir="rtl">${a.translation_urdu_kanzul_iman}</div>
            </div>
          ` : ''}

          ${a.translation_urdu_kanzul_irfan ? `
            <div class="translation-item trans-layer-kr" dir="rtl" style="${this.showKanzulIrfan ? 'display:flex;' : 'display:none;'}">
              <span class="compact-trans-tag ur-kr">کنز العرفان</span>
              <div class="trans-text urdu" dir="rtl">${a.translation_urdu_kanzul_irfan}</div>
            </div>
          ` : ''}
        </div>

        ${a.tafseer_sirat_ul_jinan ? `
          <div class="tafsir-content-drawer" id="tafsir-box-${a.number}" data-hydrated="0"></div>
        ` : ''}
      </div>
    `;
  }

  renderAyahBatch(startIndex, count) {
    const s = this.currentSurahData;
    const ayatContainer = document.getElementById("ayahs-list-container");
    if (!s || !s.ayat || !ayatContainer) return;

    const slice = s.ayat.slice(startIndex, startIndex + count);
    if (slice.length === 0) return;

    let chunkHtml = slice.map(a => this.buildSingleAyahHtml(a, s)).join("");

    if (startIndex === 0) {
      chunkHtml += `<div id="ayah-scroll-sentinel" class="scroll-sentinel" style="height: 50px; width: 100%; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 0.85rem;"></div>`;
      ayatContainer.innerHTML = chunkHtml;
      this.setupAyahSentinelObserver();
    } else {
      const sentinel = document.getElementById("ayah-scroll-sentinel");
      if (sentinel) {
        sentinel.insertAdjacentHTML("beforebegin", chunkHtml);
      } else {
        ayatContainer.insertAdjacentHTML("beforeend", chunkHtml);
      }
    }

    this.renderedAyatCount = startIndex + slice.length;

    if (this.renderedAyatCount >= s.ayat.length) {
      if (this.ayahObserver) this.ayahObserver.disconnect();
      const sentinel = document.getElementById("ayah-scroll-sentinel");
      if (sentinel) sentinel.style.display = "none";
    }
  }

  setupAyahSentinelObserver() {
    if (this.ayahObserver) this.ayahObserver.disconnect();
    const sentinel = document.getElementById("ayah-scroll-sentinel");
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    this.ayahObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (this.currentSurahData && this.currentSurahData.ayat && (this.renderedAyatCount || 0) < this.currentSurahData.ayat.length) {
            this.renderAyahBatch(this.renderedAyatCount || 0, 25);
          }
        }
      });
    }, { rootMargin: "350px 0px" });

    this.ayahObserver.observe(sentinel);
  }

  ensureAyahRendered(ayahNumber) {
    if (!this.currentSurahData || !this.currentSurahData.ayat) return;
    const targetIdx = this.currentSurahData.ayat.findIndex(a => (a.number === ayahNumber || a.ayatNumber === ayahNumber));
    if (targetIdx !== -1 && targetIdx >= (this.renderedAyatCount || 0)) {
      const neededCount = (targetIdx + 25) - (this.renderedAyatCount || 0);
      this.renderAyahBatch(this.renderedAyatCount || 0, Math.max(neededCount, 25));
    }
  }

  setupAyatContainerDelegation(ayatContainer) {
    if (!ayatContainer || ayatContainer._hasPerformanceDelegation) return;
    ayatContainer._hasPerformanceDelegation = true;

    ayatContainer.addEventListener("click", (e) => {
      // 0. Card Overflow Menu Toggle
      const overflowTrigger = e.target.closest(".card-overflow-trigger");
      if (overflowTrigger) {
        e.stopPropagation();
        const wrap = overflowTrigger.closest(".card-overflow-wrap");
        const menu = wrap ? wrap.querySelector(".card-overflow-menu") : null;
        if (menu) {
          const willOpen = !menu.classList.contains("open");
          document.querySelectorAll(".card-overflow-menu.open").forEach(m => {
            m.classList.remove("open");
            const trig = m.parentElement?.querySelector(".card-overflow-trigger");
            if (trig) trig.setAttribute("aria-expanded", "false");
          });
          menu.classList.toggle("open", willOpen);
          overflowTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        }
        return;
      }

      // Close overflow menu after choosing an action item
      const clickedOverflowItem = e.target.closest(".card-overflow-menu .overflow-item");
      if (clickedOverflowItem) {
        const openMenu = clickedOverflowItem.closest(".card-overflow-menu");
        if (openMenu) openMenu.classList.remove("open");
      }

      // 1. Tartil Audio Play
      const audioBtn = e.target.closest(".play-ayah-audio-btn");
      if (audioBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const surahId = parseInt(audioBtn.dataset.surah, 10);
        const ayahNum = parseInt(audioBtn.dataset.ayah, 10);
        if (window.AudioTartilCompanion) {
          window.AudioTartilCompanion.play(surahId, ayahNum);
        }
        return;
      }

      // 2. Word Breakdown Toggle
      const wordsBtn = e.target.closest(".toggle-ayah-words-btn");
      if (wordsBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const targetId = wordsBtn.dataset.target;
        this.hydrateDrawer('words', parseInt(String(targetId).replace('words-box-', ''), 10));
        const box = document.getElementById(targetId);
        if (box) {
          const isHidden = box.style.display === "none";
          box.style.display = isHidden ? "flex" : "none";
          wordsBtn.classList.toggle("active", isHidden);
        }
        return;
      }

      // 3. Comparative Translation Drawer Toggle
      const compareBtn = e.target.closest(".toggle-ayah-compare-btn");
      if (compareBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const targetId = compareBtn.dataset.target;
        this.hydrateDrawer('compare', parseInt(String(targetId).replace('compare-box-', ''), 10));
        const box = document.getElementById(targetId);
        if (box) {
          const isHidden = box.style.display === "none";
          box.style.display = isHidden ? "grid" : "none";
          compareBtn.classList.toggle("active", isHidden);
        }
        return;
      }

      // 4. Tafsir Drawer Toggle
      const tafsirBtn = e.target.closest(".toggle-ayah-tafsir-btn");
      if (tafsirBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const targetId = tafsirBtn.dataset.target;
        this.hydrateDrawer('tafsir', parseInt(String(targetId).replace('tafsir-box-', ''), 10));
        const drawer = document.getElementById(targetId);
        if (drawer) {
          drawer.classList.toggle("open");
          tafsirBtn.classList.toggle("active", drawer.classList.contains("open"));
        }
        return;
      }

      // 5. Tadabbur Notebook Note Opener
      const noteBtn = e.target.closest(".open-notebook-btn");
      if (noteBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const surahId = parseInt(noteBtn.dataset.surah, 10);
        const ayahNum = parseInt(noteBtn.dataset.ayah, 10);
        if (window.NotebookEngine) {
          if (typeof window.NotebookEngine.openForAyah === "function") {
            window.NotebookEngine.openForAyah(surahId, ayahNum);
          } else if (typeof window.NotebookEngine.openAyahNoteCreator === "function") {
            window.NotebookEngine.openAyahNoteCreator(surahId, ayahNum);
          }
        }
        return;
      }

      // 5b. Verse Bookmark Star
      const starBtn = e.target.closest(".toggle-ayah-star-btn");
      if (starBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.toggleAyahStar(parseInt(starBtn.dataset.surah, 10), parseInt(starBtn.dataset.ayah, 10));
        this.syncAyahStarButtons();
        return;
      }

      // 5c. Copy Direct Verse Deep-Link
      const linkBtn = e.target.closest(".copy-ayah-link-btn");
      if (linkBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.copyAyahLink(parseInt(linkBtn.dataset.surah, 10), parseInt(linkBtn.dataset.ayah, 10));
        return;
      }

      // 6. Copy Ayah
      const copyBtn = e.target.closest(".copy-ayah-btn");
      if (copyBtn) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const rawText = decodeURIComponent(copyBtn.dataset.arabic || "");
        const card = copyBtn.closest('.ayah-card');
        const ayahNum = card ? card.dataset.ayah : '';
        const text = window.WaqfEngine ? window.WaqfEngine.appendPlainTextStopSign(rawText, ayahNum) : rawText;
        navigator.clipboard?.writeText(text).then(() => {
          if (window.AppToast) window.AppToast.show("Verse copied to clipboard.");
        }).catch(() => {});
        return;
      }

      // 7. Interactive Smart Word Inspector Popover
      const pill = e.target.closest(".word-pill");
      if (pill) {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const token = pill.dataset.token || pill.querySelector('.pill-ar')?.textContent || '';
        const clean = pill.dataset.clean || token;
        if (window.SmartWordInspector && typeof window.SmartWordInspector.open === "function") {
          window.SmartWordInspector.open(pill, token, clean);
        }
        return;
      }

      // 8. Para Badge Jump
      const paraBtn = e.target.closest(".jump-to-para-btn");
      if (paraBtn) {
        const pNum = parseInt(paraBtn.dataset.para, 10);
        if (pNum && typeof this.jumpToPara === "function") {
          this.jumpToPara(pNum);
        }
        return;
      }
    });
  }

  async getAyahData(surahId, ayahNumber) {
    const sName = String(surahId).padStart(3, '0');
    let s = (window.QURAN_SURAHS && window.QURAN_SURAHS[surahId]) ||
            window[`SURAH_${sName}_DATA`] ||
            window[`SURAH_${surahId}_DATA`];

    if (s && s.ayat) {
      const ayah = s.ayat.find(a => (a.number === ayahNumber || a.ayatNumber === ayahNumber));
      return { surah: s, ayah };
    }

    // Zero-CORS script injection first (cached by Offline Pack / SW, zero 404s)
    try {
      const jsSrc = `data/surahs_js/${sName}.js?v=5.2.0`;
      if (window.QuranBundleLoader && typeof window.QuranBundleLoader.loadScript === "function") {
        await window.QuranBundleLoader.loadScript(jsSrc);
      } else {
        await new Promise((resolve) => {
          const script = document.createElement("script");
          script.src = jsSrc;
          script.onload = () => resolve();
          script.onerror = () => resolve();
          document.head.appendChild(script);
        });
      }
      s = (window.QURAN_SURAHS && window.QURAN_SURAHS[surahId]) ||
          window[`SURAH_${sName}_DATA`] ||
          window[`SURAH_${surahId}_DATA`];
      if (s && s.ayat) {
        window.QURAN_SURAHS = window.QURAN_SURAHS || {};
        window.QURAN_SURAHS[surahId] = s;
        const ayah = s.ayat.find(a => (a.number === ayahNumber || a.ayahNum === ayahNumber));
        return { surah: s, ayah };
      }
    } catch (e) {}

    // Legacy HTTP JSON fallback
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch(`data/surahs/${sName}.json`);
        if (res.ok) {
          s = await res.json();
          window.QURAN_SURAHS = window.QURAN_SURAHS || {};
          window.QURAN_SURAHS[surahId] = s;
          const ayah = s.ayat.find(a => (a.number === ayahNumber || a.ayahNum === ayahNumber));
          return { surah: s, ayah };
        }
      } catch (e) {}
    }
    return null;
  }

  renderThematicGraph(query = null) {
    const container = document.getElementById("thematic-topics-container");
    if (!container) return;

    if (query !== null) {
      this.thematicSearchQuery = query.toLowerCase();
    }
    const q = this.thematicSearchQuery || "";

    const isMatalib = this.thematicMode !== "sirat";
    let rawTopics = isMatalib ? (this.thematicGraph || []) : (this.exegeticalTopics || []);

    const badge = document.getElementById("thematic-stats-badge");

    const THEMATIC_SYNONYMS = {
      namaz: ["نماز", "صلا", "صلو", "prayer"],
      salah: ["نماز", "صلا", "صلو", "prayer"],
      prayer: ["نماز", "صلا", "دعا", "duas"],
      hajj: ["حج", "عمرہ", "کعبہ"],
      taqwa: ["تقو", "متق", "پرہیزگار"],
      piety: ["تقو", "متق", "نیک", "صالح"],
      sabr: ["صبر", "صابر", "استقامت"],
      patience: ["صبر", "صابر"],
      roza: ["روز", "صوم", "رمضان"],
      fasting: ["روز", "صوم", "رمضان"],
      zakat: ["زکو", "صدق", "انفاق", "خیرات"],
      charity: ["زکو", "صدق", "انفاق", "خیرات"],
      parents: ["والد", "ماں", "باپ"],
      walidain: ["والد", "ماں", "باپ"],
      dua: ["دعا", "مناجات"],
      jannah: ["جنت", "بہشت", "فردوس"],
      paradise: ["جنت", "بہشت"],
      tawbah: ["توبہ", "استغفار", "مغفرت"],
      repentance: ["توبہ", "استغفار"],
      quran: ["قرآن", "کتاب"],
      rasool: ["رسول", "نبی", "مصطفی"],
      prophet: ["رسول", "نبی", "انبیاء"]
    };

    const normThem = (s) => String(s || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/[ةه]/g, "ہ")
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک")
      .trim();

    let topics = rawTopics;
    if (q) {
      const qNorm = normThem(q);
      const expandedTerms = new Set([qNorm]);
      for (const tok of qNorm.split(/\s+/).filter(Boolean)) {
        if (THEMATIC_SYNONYMS[tok]) THEMATIC_SYNONYMS[tok].forEach(t => expandedTerms.add(normThem(t)));
      }
      if (THEMATIC_SYNONYMS[qNorm]) THEMATIC_SYNONYMS[qNorm].forEach(t => expandedTerms.add(normThem(t)));
      if (typeof window !== "undefined" && window.RomanUrduTranslator && typeof window.RomanUrduTranslator.expandQuery === "function") {
        try {
          (window.RomanUrduTranslator.expandQuery(q) || []).forEach(it => {
            const nt = normThem(it && it.term ? it.term : it);
            if (nt) expandedTerms.add(nt);
          });
        } catch (e) {}
      }
      const termList = Array.from(expandedTerms).filter(Boolean);
      topics = topics.filter(t => {
        const hay = [
          t.heading,
          t.roman_heading,
          t.surah_name
        ].map(normThem).filter(Boolean).join(" | ");
        return termList.some(term => hay.includes(term));
      });
    }

    if (badge) {
      if (q) {
        badge.textContent = `${topics.length.toLocaleString()} Matching ${topics.length === 1 ? 'Topic' : 'Topics'} (${isMatalib ? 'Matalib' : 'Sirat Index'})`;
      } else if (isMatalib) {
        badge.textContent = `484 Canonical Topics • 1,311 Ayah Cross-References`;
      } else {
        badge.textContent = `${rawTopics.length.toLocaleString()} Detailed Exegetical Topics • Sirat-ul-Jinan Index`;
      }
    }

    const currentLimit = this.thematicLimit || 80;
    const visibleTopics = topics.slice(0, currentLimit);

    let html = "";
    if (visibleTopics.length === 0) {
      html = `<div style="text-align: center; padding: 40px; color: var(--text-dim);">No topics found matching "${q}".</div>`;
    } else {
      visibleTopics.forEach((t, idx) => {
        const topicId = t.topic_id || (idx + 1);
        const refCount = t.references_count || (t.references ? t.references.length : 1);
        html += `
          <div class="thematic-topic-card" id="thematic-topic-${topicId}">
            <div class="thematic-card-header" dir="rtl">
              <div class="thematic-heading-wrap" style="display: flex; align-items: flex-start; gap: 10px; flex: 1;">
                <span class="thematic-seq-badge">#${idx + 1}</span>
                <div style="display: flex; flex-direction: column; gap: 3px; text-align: right; width: 100%;">
                  <h4 class="thematic-heading-urdu" dir="rtl">${t.heading}</h4>
                  ${t.roman_heading ? `<span class="thematic-sub-roman" dir="ltr">${t.roman_heading}</span>` : ''}
                </div>
              </div>
              <span class="count-pill">${refCount} ${refCount === 1 ? 'Ayah' : 'Ayat'}</span>
            </div>
            <div class="thematic-citations-row">
              ${(t.references || []).map(r => {
                const p = this.getParaForAyah(r.surah_id, r.ayat_number);
                return `
                <button class="thematic-citation-pill" data-surah="${r.surah_id}" data-ayah="${r.ayat_number}" data-topic="${topicId}">
                  <span class="pill-pnum">P.${p.para}</span> Surah ${r.surah_id}:${r.ayat_number}
                </button>
              `;}).join("")}
            </div>
            <div id="topic-preview-${topicId}" class="thematic-preview-drawer" style="display: none;"></div>
          </div>
        `;
      });

      if (topics.length > currentLimit) {
        html += `
          <div class="thematic-load-more-wrap" style="text-align: center; padding: 24px 0;">
            <button id="btn-load-more-thematic" class="filter-btn" style="padding: 10px 24px; font-size: 0.95rem; font-weight: 700; background: rgba(16, 185, 129, 0.15); border-color: rgba(16, 185, 129, 0.4); color: #34d399;">
              Load More Topics (${visibleTopics.length} of ${topics.length}) ▾
            </button>
          </div>
        `;
      }
    }

    container.innerHTML = html;

    const loadMoreBtn = document.getElementById("btn-load-more-thematic");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.thematicLimit += 80;
        this.renderThematicGraph();
      });
    }

    container.querySelectorAll(".thematic-citation-pill").forEach(pill => {
      pill.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (window.AudioSFX) window.AudioSFX.playClick();

        const sId = parseInt(pill.dataset.surah, 10);
        const aNo = parseInt(pill.dataset.ayah, 10);
        const topicId = pill.dataset.topic;
        const drawer = document.getElementById(`topic-preview-${topicId}`);
        if (!drawer) return;

        // If clicking active pill, toggle drawer closed
        if (pill.classList.contains("active") && drawer.style.display !== "none") {
          drawer.style.display = "none";
          pill.classList.remove("active");
          return;
        }

        // Deactivate sibling pills in this card
        const card = document.getElementById(`thematic-topic-${topicId}`);
        if (card) {
          card.querySelectorAll(".thematic-citation-pill").forEach(p => p.classList.remove("active"));
        }
        pill.classList.add("active");

        drawer.style.display = "block";
        drawer.innerHTML = `<div style="padding: 12px; color: var(--text-dim); text-align: center;">Loading Ayah ${sId}:${aNo} preview...</div>`;

        const data = await this.getAyahData(sId, aNo);
        const paraObj = this.getParaForAyah(sId, aNo);
        if (!data || !data.ayah) {
          drawer.innerHTML = `
            <div class="thematic-preview-header">
              <span class="para-badge jump-to-para-btn" data-para="${paraObj.para}" title="Para ${paraObj.para}: ${paraObj.name_ar} • Click to jump">Para ${paraObj.para}</span>
              <span class="preview-badge">Surah ${sId}:${aNo}</span>
              <button class="filter-btn jump-to-ayah-btn" data-surah="${sId}" data-ayah="${aNo}">Read in Ayah Analyzer ↗</button>
            </div>
          `;
        } else {
          const s = data.surah;
          const a = data.ayah;
          const ar = a.arabic || a.arabicText || a.text || '';
          const ur = a.translation_urdu_kanzul_iman || a.translation_ur_ki || a.translation_ur || '';
          const en = a.translation_english || a.translation_en || '';
          drawer.innerHTML = `
            <div class="thematic-preview-header">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span class="para-badge jump-to-para-btn" data-para="${paraObj.para}" title="Para ${paraObj.para}: ${paraObj.name_ar} (${paraObj.name_roman}) • Click to jump">Para ${paraObj.para}</span>
                <span class="preview-badge">${s.name_roman || 'Surah ' + sId} (${sId}:${aNo})</span>
                ${s.name_ar ? `<span style="font-family: var(--font-arabic); font-size: 1.15rem; color: var(--accent-gold);">${s.name_ar}</span>` : ''}
              </div>
              <button class="filter-btn jump-to-ayah-btn" data-surah="${sId}" data-ayah="${aNo}">
                📖 Read in Ayah Analyzer ↗
              </button>
            </div>
            ${ar ? `<div class="thematic-preview-arabic" dir="rtl">${window.WaqfEngine ? window.WaqfEngine.formatArabicWithStopSigns(ar, a.number) : ar}</div>` : ''}
            ${ur ? `
              <div class="thematic-preview-trans ur" dir="rtl">
                <span class="compact-trans-tag ur-ki">کنز الایمان</span>
                <span class="thematic-trans-text">${ur}</span>
              </div>
            ` : ''}
            ${en ? `
              <div class="thematic-preview-trans en" dir="ltr">
                <span class="compact-trans-tag en">EN</span>
                <span class="thematic-trans-text">${en}</span>
              </div>
            ` : ''}
          `;
        }

        const jumpBtn = drawer.querySelector(".jump-to-ayah-btn");
        if (jumpBtn) {
          jumpBtn.addEventListener("click", () => {
            if (window.AudioSFX) window.AudioSFX.playTab();
            if (window.NavigationHistory) {
              window.NavigationHistory.pushReturnContext({
                originTab: "thematic",
                originScrollY: window.scrollY,
                modalOpen: false,
                label: `Thematic Graph (Surah ${sId}:${aNo})`
              });
            }
            this.jumpToAyah(sId, aNo);
          });
        }

        const paraJumpBtn = drawer.querySelector(".jump-to-para-btn");
        if (paraJumpBtn) {
          paraJumpBtn.addEventListener("click", () => {
            if (window.AudioSFX) window.AudioSFX.playTab();
            if (window.NavigationHistory) {
              window.NavigationHistory.pushReturnContext({
                originTab: "thematic",
                originScrollY: window.scrollY,
                modalOpen: false,
                label: `Thematic Graph (Para ${paraObj.para})`
              });
            }
            this.jumpToPara(paraObj.para);
          });
        }
      });
    });
  }

  setupMutashabihatControls() {
    const searchInput = document.getElementById("mutashabihat-search-input");
    const clearBtn = document.getElementById("mutashabihat-search-clear");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.mutashabihatQuery = e.target.value.trim().toLowerCase();
        if (clearBtn) clearBtn.style.display = this.mutashabihatQuery ? "block" : "none";
        this.renderMutashabihat();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        this.mutashabihatQuery = "";
        clearBtn.style.display = "none";
        this.renderMutashabihat();
      });
    }

    const filterBtns = document.querySelectorAll(".mutashabihat-filter-btn");
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.mutashabihatFilter = btn.dataset.filter;
        this.renderMutashabihat();
      });
    });
  }

  renderMutashabihat() {
    const container = document.getElementById("mutashabihat-container");
    if (!container) return;

    let filtered = this.mutashabihat || [];

    // 1. Category Filter
    if (this.mutashabihatFilter === "refrains") {
      filtered = filtered.filter(c => (c.occurrences || []).length >= 4);
    } else if (this.mutashabihatFilter === "parallels") {
      filtered = filtered.filter(c => (c.occurrences || []).length < 4);
    }

    // 2. Query Search
    if (this.mutashabihatQuery) {
      const q = this.mutashabihatQuery;
      filtered = filtered.filter(c => {
        const occs = c.occurrences || [];
        const sampleText = c.preview_text || c.arabic_sample || (occs[0] && occs[0].arabic) || "";
        const clusterIdStr = String(c.cluster_id || "");
        if (clusterIdStr === q || sampleText.includes(q)) return true;

        return occs.some(occ => {
          const sRoman = (occ.surah_name_roman || occ.surah_roman || "").toLowerCase();
          const sAr = occ.surah_name_ar || occ.surah_arabic || "";
          const ur = (occ.translation_urdu_kanzul_iman || occ.translation_ur_ki || occ.translation_ur || "").toLowerCase();
          const en = (occ.translation_english || occ.translation_en || "").toLowerCase();
          const coord = `${occ.surah_id}:${occ.ayat_number}`;
          return sRoman.includes(q) || sAr.includes(q) || ur.includes(q) || en.includes(q) || coord.includes(q);
        });
      });
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 50px 20px; color: var(--text-dim); background: var(--bg-card); border-radius: var(--radius-lg); border: 1px solid var(--border-subtle); margin-top: 16px;">
          <div style="font-size: 2.2rem; margin-bottom: 10px;">🔍</div>
          <div style="font-size: 1.1rem; font-weight: 700; color: #fbbf24;">No Mutashabihat clusters found</div>
          <p style="margin-top: 6px; font-size: 0.85rem;">Try searching for another Surah name (e.g. 'Baqarah', 'Rahman'), verse coordinate, or Arabic text.</p>
        </div>
      `;
      return;
    }

    let html = "";
    filtered.forEach(c => {
      const occs = c.occurrences || [];
      const firstOcc = occs[0] || {};
      const sampleText = c.preview_text || c.arabic_sample || firstOcc.arabic || "";
      const isRefrain = occs.length >= 4;

      if (isRefrain) {
        // High-Frequency Master Refrain Anchor + Interactive Citation Matrix Grid
        const sampleEn = firstOcc.translation_english || firstOcc.translation_en || "";
        const sampleUr = firstOcc.translation_urdu_kanzul_iman || firstOcc.translation_ur_ki || firstOcc.translation_ur || "";

        html += `
          <div class="mutashabihat-refrain-card">
            <div class="refrain-header">
              <div class="refrain-badge-group">
                <span class="ayah-badge" style="background: rgba(6, 182, 212, 0.15); color: #38bdf8;">Cluster #${c.cluster_id}</span>
                <span class="count-pill gold">🔁 Refrain: Repeated ${c.match_count} Times</span>
              </div>
              <div style="font-size: 0.8rem; color: var(--text-dim);">
                Master Anchor Verse • Click any occurrence below to jump to Ayah Analyzer
              </div>
            </div>

            <!-- Canonical Anchor Verse Rendered ONCE -->
            <div class="refrain-anchor-arabic" dir="rtl">${sampleText}</div>

            <div class="refrain-anchor-translations">
              ${sampleEn ? `<div class="refrain-trans-en"><strong>EN:</strong> ${sampleEn}</div>` : ''}
              ${sampleUr ? `<div class="refrain-trans-ur" dir="rtl"><span class="compact-trans-tag ur-ki">کنز الایمان</span> ${sampleUr}</div>` : ''}
            </div>

            <!-- Citation Matrix Grid of Interactive Location Chips -->
            <div class="refrain-matrix-title">
              <span>📍 Citation Matrix (${occs.length} Occurrences across Quran)</span>
              <span style="font-size: 0.72rem; color: var(--text-muted); text-transform: none;">Click chip to open in Ayah Analyzer</span>
            </div>

            <div class="refrain-matrix-grid">
              ${occs.map(occ => {
                const sRoman = occ.surah_name_roman || occ.surah_roman || 'Surah ' + occ.surah_id;
                const p = this.getParaForAyah(occ.surah_id, occ.ayat_number);
                return `
                  <div class="occurrence-chip jump-to-ayah-chip" data-surah="${occ.surah_id}" data-ayah="${occ.ayat_number}" title="Jump to Surah ${sRoman} Ayah ${occ.ayat_number} (Para ${p.para}: ${p.name_ar})">
                    <span class="chip-para">P.${p.para}</span>
                    <span class="chip-loc">${occ.surah_id}:${occ.ayat_number}</span>
                    <span class="chip-name">${sRoman}</span>
                    <span class="chip-arrow">↗</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      } else {
        // Standard Comparative Layout for 2 to 3 Nuanced Parallel Verses
        html += `
          <div class="mutashabihat-cluster-card">
            <div class="cluster-card-header">
              <div class="cluster-title-group">
                <span class="ayah-badge" style="background: rgba(6, 182, 212, 0.15); color: #38bdf8;">Cluster #${c.cluster_id}</span>
                <span class="count-pill gold">${c.match_count} Parallel Verses</span>
              </div>
              <div class="cluster-arabic-anchor" dir="rtl">${sampleText}</div>
            </div>
            <div class="mutashabihat-comparison-grid">
              ${occs.map(occ => {
                const sRoman = occ.surah_name_roman || occ.surah_roman || 'Surah ' + occ.surah_id;
                const sAr = occ.surah_name_ar || occ.surah_arabic || '';
                const urTrans = occ.translation_urdu_kanzul_iman || occ.translation_ur_ki || occ.translation_ur || '';
                const enTrans = occ.translation_english || occ.translation_en || '';
                const p = this.getParaForAyah(occ.surah_id, occ.ayat_number);
                return `
                <div class="parallel-verse-node">
                  <div class="parallel-node-header">
                    <div class="parallel-location-badge">
                      <span class="para-badge jump-to-para-btn" data-para="${p.para}" title="Para ${p.para}: ${p.name_ar} (${p.name_roman}) • Click to jump">Para ${p.para}</span>
                      <span class="surah-count-pill">${occ.surah_id}. ${sRoman}</span>
                      <span class="ayah-coord-pill">Ayah ${occ.ayat_number}</span>
                      ${sAr ? `<span class="arabic-mini-name">${sAr}</span>` : ''}
                    </div>
                    <button class="filter-btn jump-to-ayah-btn" data-surah="${occ.surah_id}" data-ayah="${occ.ayat_number}">
                      Open in Ayah Analyzer ↗
                    </button>
                  </div>
                  <div class="parallel-arabic" dir="rtl">${window.WaqfEngine ? window.WaqfEngine.formatArabicWithStopSigns(occ.arabic, occ.ayat_number) : occ.arabic}</div>
                  <div class="parallel-translations">
                    ${enTrans ? `<div class="parallel-trans-en"><strong>EN:</strong> ${enTrans}</div>` : ''}
                    ${urTrans ? `<div class="parallel-trans-ur" dir="rtl"><span class="compact-trans-tag ur-ki">کنز الایمان</span> ${urTrans}</div>` : ''}
                  </div>
                </div>
              `;}).join("")}
            </div>
          </div>
        `;
      }
    });

    container.innerHTML = html;

    container.querySelectorAll(".jump-to-ayah-btn, .jump-to-ayah-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playTab();
        const sId = parseInt(btn.dataset.surah, 10);
        const aNo = parseInt(btn.dataset.ayah, 10);
        if (window.NavigationHistory) {
          window.NavigationHistory.pushReturnContext({
            originTab: "mutashabihat",
            originScrollY: window.scrollY,
            modalOpen: false,
            label: `Mutashabihat (Parallel Verses)`
          });
        }
        this.jumpToAyah(sId, aNo);
      });
    });
  }

  setupStickyController() {
    const stickyCtrl = document.getElementById("sticky-ayah-controller");
    const stickySelect = document.getElementById("sticky-surah-select");
    const stickyInput = document.getElementById("sticky-ayah-input");
    const stickyJumpBtn = document.getElementById("sticky-jump-btn");
    const stickyDensityToggle = document.getElementById("sticky-density-toggle");
    const stickyScrollTopBtn = document.getElementById("sticky-scroll-top-btn");

    if (!stickyCtrl) return;

    // Populate dropdown
    if (stickySelect && this.surahsTelemetry) {
      let html = "";
      this.surahsTelemetry.forEach(s => {
        html += `<option value="${s.id}">${s.id}. ${s.name_roman} (${s.name_ar})</option>`;
      });
      stickySelect.innerHTML = html;

      stickySelect.addEventListener("change", (e) => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const surahId = parseInt(e.target.value, 10);
        const mainSelect = document.getElementById("active-surah-select");
        if (mainSelect) mainSelect.value = surahId;
        this.loadSurah(surahId);
      });
    }

    // Jump by number
    const doJump = () => {
      const val = parseInt(stickyInput.value, 10);
      if (!val || val < 1) return;
      if (window.AudioSFX) window.AudioSFX.playClick();
      this.ensureAyahRendered(val);
      const target = document.getElementById(`ayah-node-${val}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.style.borderColor = "var(--border-focus)";
        target.style.boxShadow = "0 0 25px rgba(16, 185, 129, 0.4)";
        setTimeout(() => {
          target.style.borderColor = "";
          target.style.boxShadow = "";
        }, 2500);
      }
    };

    if (stickyJumpBtn) {
      stickyJumpBtn.addEventListener("click", doJump);
    }
    if (stickyInput) {
      stickyInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") doJump();
      });
    }

    // Toggle density
    if (stickyDensityToggle) {
      stickyDensityToggle.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const newMode = (this.ayahViewMode === "compact") ? "deep" : "compact";
        this.setAyahViewMode(newMode);
        const txt = stickyDensityToggle.querySelector(".density-text");
        const ico = stickyDensityToggle.querySelector(".density-icon");
        if (txt) txt.textContent = (newMode === "compact") ? "Compact" : "Deep View";
        if (ico) ico.textContent = (newMode === "compact") ? "⚡" : "🔬";
      });
    }

    // Scroll to top
    if (stickyScrollTopBtn) {
      stickyScrollTopBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Smart Directional Auto-Hide Scroll Controller (Anti-Occlusion Invariant)
    let lastScrollY = window.scrollY || 0;
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const tabAyahs = document.getElementById("tab-ayahs");
          const isAyahsActive = tabAyahs && tabAyahs.classList.contains("active");
          const currentY = window.scrollY || 0;
          const diff = currentY - lastScrollY;

          if (!isAyahsActive) {
            stickyCtrl.classList.remove("visible");
            stickyCtrl.classList.remove("scrolled-hidden");
          } else if (currentY <= 140) {
            // Near top of page: keep controller hidden so grand Surah banner and Ayah 1 are 100% visible
            stickyCtrl.classList.remove("visible");
            stickyCtrl.classList.remove("scrolled-hidden");
          } else if (diff > 8 && currentY > 200) {
            // Scrolling down to read: auto-hide out of view for 100% full-screen scripture reading
            stickyCtrl.classList.remove("visible");
            stickyCtrl.classList.add("scrolled-hidden");
          } else if (diff < -8) {
            // Scrolling up to navigate: smoothly reveal
            stickyCtrl.classList.remove("scrolled-hidden");
            stickyCtrl.classList.add("visible");
          }

          lastScrollY = currentY;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  renderWaqfRules() {
    const container = document.getElementById("waqf-rules-container");
    if (!container) return;

    let html = `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px;">`;
    this.waqfRules.forEach(w => {
      const displaySym = w.symbol === 'O' ? '۝' : w.symbol;
      const titleUr = w.name_ur || displaySym;
      const titleEn = w.name_en || 'Waqf Sign';
      const actionEn = w.action_en ? `<div style="font-size: 0.82rem; color: #94a3b8; margin-top: 4px; line-height: 1.4;"><strong style="color: #cbd5e1;">Rule:</strong> ${w.action_en}</div>` : '';
      const actionUr = w.action_ur ? `<div style="font-size: 0.92rem; color: #fbbf24; font-family: var(--font-urdu); direction: rtl; text-align: right; margin-top: 2px;">${w.action_ur}</div>` : '';

      html += `
        <div class="semantic-card" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 10px;">
              <div style="width: 52px; height: 52px; background: rgba(16, 185, 129, 0.15); border: 1px solid var(--border-accent); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-family: 'AlMushafWaqf', var(--font-arabic); font-size: 2rem; color: #34d399; flex-shrink: 0;">
                ${displaySym}
              </div>
              <div style="flex: 1; min-width: 0;">
                <div style="font-size: 0.76rem; color: var(--accent-gold); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">${titleEn}</div>
                <div style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); font-family: var(--font-urdu); direction: rtl; text-align: right;">${titleUr}</div>
              </div>
            </div>
            ${actionEn}
            ${actionUr}
          </div>
          <div style="font-family: var(--font-urdu); font-size: 1.20rem; line-height: 1.8; color: #cbd5e1; direction: rtl; text-align: right; margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px;">
            ${w.description}
          </div>
        </div>
      `;
    });
    html += `</div>`;

    container.innerHTML = html;
  }

  setupPickerModals() {
    // 1. Surah Picker Modal
    const surahModal = document.getElementById("surah-picker-modal");
    const openSurahBtn = document.getElementById("btn-open-surah-picker");
    const closeSurahBtn = document.getElementById("surah-picker-close");
    const surahSearch = document.getElementById("surah-picker-search");
    const surahClear = document.getElementById("surah-picker-search-clear");
    const surahGrid = document.getElementById("surah-picker-grid");
    const surahCatBtns = document.querySelectorAll(".surah-cat-filter-btn");

    let currentSurahFilter = "all";
    let currentSurahSearch = "";

    const renderSurahPickerCards = () => {
      if (!surahGrid || !this.surahsTelemetry) return;
      let list = [...this.surahsTelemetry];

      if (currentSurahFilter === "makki") {
        list = list.filter(s => (s.place || "").toLowerCase().includes("makki") || /مک|مك/.test(s.place || ""));
      } else if (currentSurahFilter === "madani") {
        list = list.filter(s => (s.place || "").toLowerCase().includes("madani") || /مدن/.test(s.place || ""));
      }

      if (currentSurahSearch) {
        const q = currentSurahSearch.toLowerCase().replace(/-/g, ' ');
        list = list.filter(s => {
          const rName = (s.name_roman || '').toLowerCase().replace(/-/g, ' ');
          return rName.includes(q) ||
                 (s.name_ar && s.name_ar.includes(currentSurahSearch)) ||
                 String(s.id) === currentSurahSearch ||
                 String(s.revelation_order) === currentSurahSearch;
        });
      }

      if (list.length === 0) {
        surahGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-dim);">No Surahs match your search.</div>`;
        return;
      }

      let html = "";
      list.forEach(s => {
        const isMakki = (s.place || "").toLowerCase().includes("makki") || /مک|مك/.test(s.place || "");
        const isActive = this.activeSurahId === s.id;
        html += `
          <div class="surah-picker-card ${isActive ? 'active' : ''}" data-surah="${s.id}">
            <div class="card-num-box ${isMakki ? 'makki' : 'madani'}">${s.id}</div>
            <div class="card-info-box">
              <div class="card-title-row">
                <span class="card-roman-name">${s.name_roman}</span>
                <span class="card-arabic-name">${s.name_ar}</span>
              </div>
              <div class="card-meta-row">
                <span class="card-place-tag ${isMakki ? 'makki' : 'madani'}">${isMakki ? 'Makki' : 'Madani'}</span>
                <span>${s.total_ayat} Ayat</span>
                <span>Rev #${s.revelation_order}</span>
              </div>
            </div>
          </div>
        `;
      });
      surahGrid.innerHTML = html;

      surahGrid.querySelectorAll(".surah-picker-card").forEach(card => {
        card.addEventListener("click", () => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          const sId = parseInt(card.dataset.surah, 10);
          this.loadSurah(sId);
          if (surahModal) surahModal.style.display = "none";
        });
      });
    };

    if (openSurahBtn && surahModal) {
      openSurahBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        surahModal.style.display = "flex";
        renderSurahPickerCards();
        setTimeout(() => surahSearch && surahSearch.focus(), 100);
      });
    }

    if (closeSurahBtn && surahModal) {
      closeSurahBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        surahModal.style.display = "none";
      });
    }

    if (surahModal) {
      surahModal.addEventListener("click", (e) => {
        if (e.target === surahModal) {
          surahModal.style.display = "none";
        }
      });
    }

    if (surahSearch) {
      surahSearch.addEventListener("input", (e) => {
        currentSurahSearch = e.target.value.trim();
        if (surahClear) surahClear.style.display = currentSurahSearch ? "block" : "none";
        renderSurahPickerCards();
      });
    }

    if (surahClear) {
      surahClear.addEventListener("click", () => {
        surahSearch.value = "";
        currentSurahSearch = "";
        surahClear.style.display = "none";
        renderSurahPickerCards();
      });
    }

    surahCatBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        surahCatBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentSurahFilter = btn.dataset.filter;
        renderSurahPickerCards();
      });
    });

    // 2. Para (Juz) Picker Modal
    const paraModal = document.getElementById("para-picker-modal");
    const openParaBtn = document.getElementById("btn-open-para-picker");
    const closeParaBtn = document.getElementById("para-picker-close");
    const paraSearch = document.getElementById("para-picker-search");
    const paraClear = document.getElementById("para-picker-search-clear");
    const paraGrid = document.getElementById("para-picker-grid");

    let currentParaSearch = "";

    const renderParaPickerCards = () => {
      if (!paraGrid) return;
      const list = (this.paras && this.paras.length) ? this.paras : (window.QURAN_PARAS || []);
      let filtered = [...list];

      if (currentParaSearch) {
        const q = currentParaSearch.toLowerCase();
        filtered = filtered.filter(p => {
          return String(p.para) === q ||
                 (p.name_roman && p.name_roman.toLowerCase().includes(q)) ||
                 (p.name_ar && p.name_ar.includes(currentParaSearch));
        });
      }

      if (filtered.length === 0) {
        paraGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-dim);">No Paras match your search.</div>`;
        return;
      }

      let html = "";
      filtered.forEach(p => {
        html += `
          <div class="para-picker-card" data-para="${p.para}" data-start-surah="${p.start_surah}" data-start-ayah="${p.start_ayah}">
            <div class="card-num-box makki">${p.para}</div>
            <div class="card-info-box">
              <div class="card-title-row">
                <span class="card-roman-name">${p.name_roman}</span>
                <span class="card-arabic-name">${p.name_ar}</span>
              </div>
              <div class="card-meta-row">
                <span>Starts: Surah ${p.start_surah}:${p.start_ayah}</span>
                <span>${p.total_ayat || 148} Ayat</span>
              </div>
            </div>
          </div>
        `;
      });
      paraGrid.innerHTML = html;

      paraGrid.querySelectorAll(".para-picker-card").forEach(card => {
        card.addEventListener("click", () => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          const sId = parseInt(card.dataset.startSurah, 10);
          const aNo = parseInt(card.dataset.startAyah, 10);
          this.jumpToAyah(sId, aNo);
          if (paraModal) paraModal.style.display = "none";
        });
      });
    };

    if (openParaBtn && paraModal) {
      openParaBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        paraModal.style.display = "flex";
        renderParaPickerCards();
        setTimeout(() => paraSearch && paraSearch.focus(), 100);
      });
    }

    if (closeParaBtn && paraModal) {
      closeParaBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        paraModal.style.display = "none";
      });
    }

    if (paraModal) {
      paraModal.addEventListener("click", (e) => {
        if (e.target === paraModal) {
          paraModal.style.display = "none";
        }
      });
    }

    if (paraSearch) {
      paraSearch.addEventListener("input", (e) => {
        currentParaSearch = e.target.value.trim();
        if (paraClear) paraClear.style.display = currentParaSearch ? "block" : "none";
        renderParaPickerCards();
      });
    }

    if (paraClear) {
      paraClear.addEventListener("click", () => {
        paraSearch.value = "";
        currentParaSearch = "";
        paraClear.style.display = "none";
        renderParaPickerCards();
      });
    }

    // ESC to close any open picker
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (surahModal && surahModal.style.display !== "none") {
          surahModal.style.display = "none";
        }
        if (paraModal && paraModal.style.display !== "none") {
          paraModal.style.display = "none";
        }
      }
    });
  }

  setupFontScaler() {
    const scales = [0.85, 1.0, 1.15, 1.3, 1.5, 1.75];
    let currentIdx = 1; // Default: 1.0 (100%)

    const saved = localStorage.getItem("quran_font_scale");
    if (saved) {
      const val = parseFloat(saved);
      const foundIdx = scales.indexOf(val);
      if (foundIdx !== -1) currentIdx = foundIdx;
    }

    const decBtn = document.getElementById("btn-font-dec");
    const incBtn = document.getElementById("btn-font-inc");
    const resetBtn = document.getElementById("btn-font-reset");

    const applyScale = () => {
      const scale = scales[currentIdx];
      document.documentElement.style.setProperty('--ayah-font-scale', scale);
      localStorage.setItem("quran_font_scale", scale);

      if (resetBtn) {
        resetBtn.classList.toggle("active", scale === 1.0);
        resetBtn.textContent = `${Math.round(scale * 100)}%`;
      }

      if (decBtn) {
        decBtn.disabled = (currentIdx === 0);
        decBtn.style.opacity = (currentIdx === 0) ? "0.4" : "1";
        decBtn.style.cursor = (currentIdx === 0) ? "not-allowed" : "pointer";
      }

      if (incBtn) {
        incBtn.disabled = (currentIdx === scales.length - 1);
        incBtn.style.opacity = (currentIdx === scales.length - 1) ? "0.4" : "1";
        incBtn.style.cursor = (currentIdx === scales.length - 1) ? "not-allowed" : "pointer";
      }
    };

    applyScale();

    if (decBtn) {
      decBtn.addEventListener("click", () => {
        if (currentIdx > 0) {
          if (window.AudioSFX) window.AudioSFX.playClick();
          currentIdx--;
          applyScale();
        }
      });
    }

    if (incBtn) {
      incBtn.addEventListener("click", () => {
        if (currentIdx < scales.length - 1) {
          if (window.AudioSFX) window.AudioSFX.playClick();
          currentIdx++;
          applyScale();
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        currentIdx = 1; // 1.0 (100%)
        applyScale();
      });
    }
  }
}

window.CorpusEngine = new CorpusEngine();
