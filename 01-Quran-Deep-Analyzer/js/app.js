/**
 * AppToast - Shared non-blocking status toast (no native alert/confirm dialogs)
 */
const AppToast = {
  show(msg, kind = 'info') {
    if (typeof document === 'undefined') return;
    let el = document.getElementById('app-global-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-global-toast';
      el.className = 'app-global-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('error', 'success');
    if (kind === 'error' || kind === 'success') el.classList.add(kind);
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2800);
  }
};
window.AppToast = AppToast;

/**
 * AtelierIcons - Uniform Monoline SVG System (Zero OS Emoji Inconsistency)
 */
const AtelierIcons = {
  _paths: {
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"></polygon>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"></rect><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"></rect>',
    bookTafsir: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>',
    starFilled: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"></polygon>',
    moreDots: '<circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"></circle><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"></circle><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"></circle>',
    search: '<circle cx="11" cy="11" r="7.5"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"></path>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path>',
    close: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
  },
  icon(name, size = 15) {
    const body = this._paths[name] || this._paths.bookTafsir;
    return `<svg class="atelier-svg atelier-svg-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }
};
window.AtelierIcons = AtelierIcons;

/**
 * SmartWordInspector - Interactive Gold-Trimmed Lexicon Popover for Word Pills
 */
const SmartWordInspector = {
  _bound: false,
  stripArabic(s) {
    return String(s || '')
      .replace(/[\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\ufb50-\ufdff\ufe70-\ufeff]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/ی/g, 'ي')
      .replace(/ک/g, 'ك')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .trim();
  },
  ensurePopover() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('smart-word-popover');
    if (!el) {
      el = document.createElement('div');
      el.id = 'smart-word-popover';
      el.className = 'word-inspector-popover';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Quranic Word Details');
      el.style.display = 'none';
      document.body.appendChild(el);
    }
    if (!this._bound) {
      this._bound = true;
      document.addEventListener('click', (e) => {
        const pop = document.getElementById('smart-word-popover');
        if (!pop || pop.style.display === 'none') return;
        if (!e.target.closest('#smart-word-popover') && !e.target.closest('.word-pill')) {
          this.close();
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });
    }
    return el;
  },
  close() {
    const el = document.getElementById('smart-word-popover');
    if (el) el.style.display = 'none';
  },
  _lex: null,
  _lexSource: null,
  _PREFIXES: ['\u0648\u0627\u0644', '\u0628\u0627\u0644', '\u0641\u0627\u0644', '\u0643\u0627\u0644', '\u0644\u0644', '\u0627\u0644', '\u0648', '\u0641', '\u0628', '\u0643', '\u0644', '\u0633'],
  _SUFFIXES: ['\u0647\u0645\u0627', '\u0643\u0645\u0627', '\u0647\u0645', '\u0647\u0646', '\u0643\u0645', '\u0646\u0627', '\u0647\u0627', '\u0648\u0646', '\u064a\u0646', '\u0627\u062a', '\u0648\u0627', '\u0627\u0646', '\u062a\u0645', '\u0646\u064a', '\u0647', '\u0643', '\u064a', '\u0627', '\u0646', '\u0629'],
  ensureLexicon() {
    const core = window.QURAN_CORE_DATA;
    if (!core || !core.wordsTop1000) return null;
    if (this._lex && this._lexSource === core) return this._lex;
    const lex = { words: new Map(), lemmas: new Map(), hapax: new Map(), roots: new Map(), samples: new Map() };
    (core.wordsTop1000 || []).forEach(w => {
      const k = this.stripArabic(w.clean || w.token);
      if (k && !lex.words.has(k)) lex.words.set(k, w);
    });
    (core.lemmas || []).forEach(l => {
      const k = this.stripArabic(l.lemma_ar);
      if (k && !lex.lemmas.has(k)) lex.lemmas.set(k, l);
    });
    (core.hapax || []).forEach(h => {
      const k = this.stripArabic(h.clean || h.token);
      if (k && !lex.hapax.has(k)) lex.hapax.set(k, h);
    });
    (core.roots || []).forEach(r => {
      const k = this.stripArabic(r.root_ar);
      if (k && !lex.roots.has(k)) lex.roots.set(k, r);
      if (Array.isArray(r.lemmas_sample)) {
        r.lemmas_sample.forEach(ls => {
          const sk = this.stripArabic(ls);
          if (sk && !lex.samples.has(sk)) lex.samples.set(sk, r);
        });
      }
    });
    this._lex = lex;
    this._lexSource = core;
    return lex;
  },
  candidateForms(norm) {
    const forms = [norm];
    const seen = new Set(forms);
    const add = (f) => { if (f.length >= 2 && !seen.has(f)) { seen.add(f); forms.push(f); } };
    const stems = [norm];
    for (const p of this._PREFIXES) {
      if (norm.startsWith(p) && norm.length - p.length >= 2) { const s = norm.slice(p.length); add(s); stems.push(s); }
    }
    for (const base of stems) {
      for (const sfx of this._SUFFIXES) {
        if (base.endsWith(sfx) && base.length - sfx.length >= 2) add(base.slice(0, base.length - sfx.length));
      }
    }
    return forms;
  },
  resolveWord(norm) {
    const lex = this.ensureLexicon();
    const res = { word: null, root: null, isHapax: false };
    if (!lex) return res;
    const forms = this.candidateForms(norm);
    for (const f of forms) {
      const w = lex.words.get(f) || lex.lemmas.get(f);
      if (w) { res.word = w; break; }
      const h = lex.hapax.get(f);
      if (h) { res.word = h; res.isHapax = true; break; }
    }
    const rootCode = res.word && (res.word.root_ar || res.word.root);
    if (rootCode) res.root = lex.roots.get(this.stripArabic(rootCode)) || null;
    if (!res.root) {
      for (const f of forms) {
        const r = lex.samples.get(f) || lex.roots.get(f);
        if (r) { res.root = r; break; }
      }
    }
    return res;
  },
  async open(anchorEl, token, clean) {
    const pop = this.ensurePopover();
    if (!pop) return;
    const norm = this.stripArabic(clean || token);
    pop.innerHTML = `<div class="wi-head"><span class="wi-ar" dir="rtl">${token || clean}</span><button type="button" class="wi-close" onclick="window.SmartWordInspector.close()" aria-label="Close">✕</button></div><div class="wi-body"><span class="wi-loading">Inspecting corpus lexicon...</span></div>`;
    this._position(pop, anchorEl);

    if ((!window.QURAN_CORE_DATA || !window.QURAN_CORE_DATA.wordsTop1000) && window.QuranBundleLoader && typeof window.QuranBundleLoader.ensureForTab === 'function') {
      try { await window.QuranBundleLoader.ensureForTab('frequency'); } catch (e) {}
    }

    const hit = this.resolveWord(norm);
    const matchWord = hit.word;
    const matchRoot = hit.root;

    const meaningEn = (matchWord && matchWord.meaning_en) || (matchRoot && matchRoot.meaning_en) || '';
    const meaningUr = (matchWord && matchWord.meaning_ur) || (matchRoot && matchRoot.meaning_ur) || '';
    const occCount = (matchWord && matchWord.occurrences) || (hit.isHapax ? 1 : null);
    const surahsCount = matchWord && matchWord.surahs_count;
    const safeQuery = encodeURIComponent(clean || token);

    pop.innerHTML = `
      <div class="wi-head">
        <div class="wi-title-wrap">
          <span class="wi-ar" dir="rtl">${token || clean}</span>
          ${matchRoot ? `<span class="wi-root-tag" title="Arabic Root Family">Root: ${matchRoot.root_display || matchRoot.root_ar}</span>` : ''}
        </div>
        <button type="button" class="wi-close" onclick="window.SmartWordInspector.close()" aria-label="Close">✕</button>
      </div>
      <div class="wi-body">
        ${meaningEn || meaningUr ? `
          <div class="wi-meaning">
            ${meaningEn ? `<div class="wi-en">${meaningEn}</div>` : ''}
            ${meaningUr ? `<div class="wi-ur">${meaningUr}</div>` : ''}
          </div>
        ` : `<div class="wi-muted">Classical Qur'anic word form &middot; Tap below to find every verse occurrence.</div>`}
        ${occCount ? `<div class="wi-stats">${Number(occCount).toLocaleString()} occurrence${occCount === 1 ? '' : 's'}${surahsCount ? ` across ${surahsCount} Surahs` : ''}</div>` : ''}
      </div>
      <div class="wi-actions">
        <button type="button" class="wi-action-btn primary" onclick="window.SmartWordInspector.searchWord('${safeQuery}')">Search All Verses ↗</button>
        ${matchRoot ? `<button type="button" class="wi-action-btn" onclick="window.SmartWordInspector.openRoot('${encodeURIComponent(matchRoot.root_bw || matchRoot.root_ar)}')">Root Study ↗</button>` : ''}
      </div>
    `;
    this._position(pop, anchorEl);
  },
  _position(pop, anchorEl) {
    pop.style.display = 'block';
    if (!anchorEl || typeof anchorEl.getBoundingClientRect !== 'function') return;
    const r = anchorEl.getBoundingClientRect();
    const popW = Math.min(310, window.innerWidth - 20);
    const left = Math.max(10, Math.min(r.left + r.width / 2 - popW / 2, window.innerWidth - popW - 10));
    const top = Math.min(r.bottom + 8, window.innerHeight - 210);
    pop.style.width = `${popW}px`;
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(58, top)}px`;
  },
  searchWord(encoded) {
    const q = decodeURIComponent(encoded || '');
    this.close();
    if (typeof window.switchAppTab === 'function') window.switchAppTab('search');
    setTimeout(() => {
      if (window.SearchStudioEngine && typeof window.SearchStudioEngine.applyTopicQuery === 'function') {
        window.SearchStudioEngine.applyTopicQuery(q);
      }
    }, 120);
  },
  openRoot(encodedKey) {
    const key = decodeURIComponent(encodedKey || '');
    this.close();
    if (typeof window.switchAppTab === 'function') window.switchAppTab('roots');
    setTimeout(() => {
      if (window.MorphologyEngine && typeof window.MorphologyEngine.openRootInspector === 'function') {
        window.MorphologyEngine.openRootInspector(key);
      }
    }, 180);
  }
};
window.SmartWordInspector = SmartWordInspector;

/**
 * ReaderSpotlight - Compact Dismissible Discovery Strip & Reflection Prompt
 */
const ReaderSpotlight = {
  _reflections: [
    { surah: 94, ayah: 6, label: 'Ash-Sharh 94:6', quote: 'Verily, with hardship comes ease.' },
    { surah: 2, ayah: 286, label: 'Al-Baqarah 2:286', quote: 'Allah does not burden a soul beyond what it can bear.' },
    { surah: 13, ayah: 28, label: "Ar-Ra'd 13:28", quote: 'Surely, in the remembrance of Allah do hearts find rest.' },
    { surah: 55, ayah: 13, label: 'Ar-Rahman 55:13', quote: 'Which favours of your Lord will you deny?' }
  ],
  init() {
    const strip = document.getElementById('reader-spotlight-strip');
    if (!strip) return;
    try {
      if (localStorage.getItem('quran_spotlight_hidden') === 'true') {
        strip.classList.add('spotlight-hidden');
      }
    } catch (e) {}

    const ref = this._reflections[new Date().getDate() % this._reflections.length];
    const refBtn = document.getElementById('spotlight-reflection-btn');
    if (refBtn && ref) {
      refBtn.innerHTML = `<span class="spot-badge">Reflection</span><span class="spot-quote">"${ref.quote}"</span><span class="spot-ref">${ref.label} &rarr;</span>`;
      refBtn.onclick = () => {
        if (window.CorpusEngine) window.CorpusEngine.jumpToAyah(ref.surah, ref.ayah);
      };
    }

    const resumeBtn = document.getElementById('spotlight-resume-btn');
    if (resumeBtn) {
      try {
        const saved = JSON.parse(localStorage.getItem('quran_last_read') || '{}');
        if (saved.surah && (saved.surah > 1 || saved.ayah > 1)) {
          resumeBtn.style.display = 'inline-flex';
          resumeBtn.textContent = `Resume ${saved.surah}:${saved.ayah || 1}`;
          resumeBtn.onclick = () => {
            if (window.CorpusEngine) window.CorpusEngine.jumpToAyah(saved.surah, saved.ayah || 1);
          };
        }
      } catch (e) {}
    }

    const dismissBtn = document.getElementById('spotlight-dismiss-btn');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        strip.classList.add('spotlight-hidden');
        try { localStorage.setItem('quran_spotlight_hidden', 'true'); } catch (e) {}
      });
    }
  }
};
window.ReaderSpotlight = ReaderSpotlight;

/**
 * DisplaySettings - Unified Translation Mode, Font Family (Mehr / Jameel / Naskh), and Scale
 */
const DisplaySettings = {
  validModes: ['ki_en', 'ki_only', 'kr_only', 'all3', 'en_only'],
  validFonts: ['mehr', 'jameel', 'naskh'],
  _jameelInjected: false,

  init() {
    this.applyAll(false);
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.card-overflow-wrap')) {
        document.querySelectorAll('.card-overflow-menu.open').forEach(m => {
          m.classList.remove('open');
          m.parentElement?.querySelector('.card-overflow-trigger')?.setAttribute('aria-expanded', 'false');
        });
      }
    });
  },

  getTranslationMode() {
    try {
      const m = localStorage.getItem('quran_translation_mode');
      return this.validModes.includes(m) ? m : 'ki_en';
    } catch (e) { return 'ki_en'; }
  },

  setTranslationMode(mode) {
    if (!this.validModes.includes(mode)) mode = 'ki_en';
    try { localStorage.setItem('quran_translation_mode', mode); } catch (e) {}
    this.applyAll(true);
  },

  getFont() {
    try {
      const f = localStorage.getItem('quran_urdu_font');
      return this.validFonts.includes(f) ? f : 'mehr';
    } catch (e) { return 'mehr'; }
  },

  setFont(font) {
    if (!this.validFonts.includes(font)) font = 'mehr';
    try { localStorage.setItem('quran_urdu_font', font); } catch (e) {}
    if (font === 'naskh') {
      try { localStorage.setItem('quran_duas_font_family', 'naskh'); } catch (e) {}
      try { localStorage.setItem('quran_urdu_font_preference', 'naskh'); } catch (e) {}
    } else {
      try { localStorage.setItem('quran_duas_font_family', 'nastaleeq'); } catch (e) {}
      try { localStorage.setItem('quran_urdu_font_preference', 'nastaleeq'); } catch (e) {}
    }
    this.applyAll(true);
  },

  ensureJameelFontLoaded() {
    if (this._jameelInjected || typeof document === 'undefined') return;
    this._jameelInjected = true;
    const st = document.createElement('style');
    st.id = 'on-demand-jameel-noori';
    st.textContent = `@font-face { font-family: 'JameelNoori'; src: url('fonts/Jameel%20Noori%20Nastaleeq%20New.ttf') format('truetype'); font-display: swap; }`;
    document.head.appendChild(st);
    AppToast.show('Classic Jameel Noori font activating...');
  },

  getScale() {
    try {
      const s = parseFloat(localStorage.getItem('quran_font_scale'));
      return (!isNaN(s) && s >= 0.8 && s <= 1.5) ? s : 1.0;
    } catch (e) { return 1.0; }
  },

  setScale(scale) {
    const clamped = Math.min(1.45, Math.max(0.85, Math.round(scale * 100) / 100));
    try { localStorage.setItem('quran_font_scale', String(clamped)); } catch (e) {}
    this.applyAll(true);
  },

  setSfxEnabled(enabled) {
    const mute = !enabled;
    if (window.AudioSFX && typeof window.AudioSFX.setMuted === 'function') {
      window.AudioSFX.setMuted(mute);
    } else {
      try { localStorage.setItem('quran_sfx_muted', mute ? 'true' : 'false'); } catch (e) {}
    }
    if (enabled && window.AudioSFX && typeof window.AudioSFX.playClick === 'function') {
      window.AudioSFX.playClick();
    }
    this.applyAll(false);
    AppToast.show(enabled ? 'UI Sound Effects ON' : 'UI Sound Effects Muted');
  },

  async refreshOfflineStatus() {
    if (!window.QuranBundleLoader || typeof window.QuranBundleLoader.getOfflinePackStatus !== 'function') return;
    const status = await window.QuranBundleLoader.getOfflinePackStatus();
    const txt = document.getElementById('offline-pack-status-text');
    const btn = document.getElementById('offline-pack-download-btn');
    const track = document.getElementById('offline-progress-track');
    const fill = document.getElementById('offline-progress-fill');
    if (!txt || !btn) return;
    if (!status.supported) {
      txt.textContent = 'Local file:// mode active · All 114 Surahs available offline';
      btn.textContent = '100% Ready';
      btn.disabled = true;
    } else if (status.complete) {
      txt.textContent = '114 / 114 Surahs + Duas/Search bundles cached offline';
      btn.textContent = '✓ Cached';
      btn.classList.add('done');
      if (track && fill) {
        track.style.display = 'block';
        fill.style.width = '100%';
      }
    } else {
      txt.textContent = `${status.cached} / 114 Surahs cached · Tap to save full Quran offline`;
      btn.textContent = 'Download All';
      btn.disabled = false;
      btn.classList.remove('done');
    }
  },

  async startOfflineDownload() {
    if (!window.QuranBundleLoader || typeof window.QuranBundleLoader.downloadOfflineQuranPack !== 'function') return;
    const txt = document.getElementById('offline-pack-status-text');
    const btn = document.getElementById('offline-pack-download-btn');
    const track = document.getElementById('offline-progress-track');
    const fill = document.getElementById('offline-progress-fill');
    if (btn) { btn.disabled = true; btn.textContent = 'Caching...'; }
    if (track) track.style.display = 'block';
    try {
      await window.QuranBundleLoader.downloadOfflineQuranPack((done, total) => {
        const pct = Math.round((done / total) * 100);
        if (fill) fill.style.width = `${pct}%`;
        if (txt) txt.textContent = `Downloading offline Surahs: ${done} / ${total} (${pct}%)`;
      });
      await this.refreshOfflineStatus();
      if (window.AudioSFX && typeof window.AudioSFX.playChime === 'function') window.AudioSFX.playChime();
      AppToast.show('All 114 Surahs cached for offline reading!', 'success');
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = 'Retry'; }
      if (txt) txt.textContent = `Download paused: ${err.message || 'Check connection'}`;
      AppToast.show('Offline download interrupted. Retry when online.', true);
    }
  },

  applyAll(emit) {
    if (typeof document === 'undefined') return;
    const mode = this.getTranslationMode();
    const font = this.getFont();
    const scale = this.getScale();

    document.body.setAttribute('data-trans-mode', mode);
    document.body.classList.toggle('font-mode-naskh', font === 'naskh');
    document.body.classList.toggle('font-mode-jameel', font === 'jameel');
    document.documentElement.style.setProperty('--ayah-font-scale', String(scale));
    document.documentElement.style.setProperty('--dua-font-scale', String(scale));

    if (font === 'jameel') {
      this.ensureJameelFontLoaded();
      const fam = "'JameelNoori', 'MehrNastaliqWeb', serif";
      document.documentElement.style.setProperty('--font-urdu', fam);
      document.documentElement.style.setProperty('--font-urdu-current', fam);
      document.documentElement.style.setProperty('--urdu-line-height', '2.08');
      document.documentElement.style.setProperty('--urdu-opt-lh', '2.08');
    } else if (font === 'naskh') {
      const fam = "'AlQalamQuran', 'Noto Naskh Arabic', 'Amiri', sans-serif";
      document.documentElement.style.setProperty('--font-urdu', fam);
      document.documentElement.style.setProperty('--font-urdu-current', fam);
      document.documentElement.style.setProperty('--urdu-line-height', '1.78');
      document.documentElement.style.setProperty('--urdu-opt-lh', '1.78');
    } else {
      const fam = "'MehrNastaliqWeb', 'Noto Nastaliq Urdu', serif";
      document.documentElement.style.setProperty('--font-urdu', fam);
      document.documentElement.style.setProperty('--font-urdu-current', fam);
      document.documentElement.style.setProperty('--urdu-line-height', '2.02');
      document.documentElement.style.setProperty('--urdu-opt-lh', '2.02');
    }

    document.querySelectorAll('[data-trans-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.transChoice === mode);
    });
    document.querySelectorAll('[data-font-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.fontChoice === font);
    });
    document.querySelectorAll('[data-global-scale-label]').forEach(el => {
      el.textContent = `${Math.round(scale * 100)}%`;
    });
    const sfxMuted = (window.AudioSFX && typeof window.AudioSFX.isMuted === 'function')
      ? window.AudioSFX.isMuted()
      : (localStorage.getItem('quran_sfx_muted') === 'true');
    document.querySelectorAll('[data-sfx-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sfxChoice === (sfxMuted ? 'off' : 'on'));
    });

    if (emit && typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('quran:display-changed', { detail: { mode, font, scale } }));
    }
  }
};
window.DisplaySettings = DisplaySettings;

/**
 * ThemeEngine - Curated Multi-Theme Orchestrator
 * (Cyber / OLED Black / Warm Parchment)
 */
const ThemeEngine = {
  themes: ['cyber', 'oled', 'parchment'],
  themeIcons: {
    cyber: '🌙',
    oled: '🖤',
    parchment: '📜'
  },
  themeLabels: {
    cyber: 'Cyber',
    oled: 'OLED',
    parchment: 'Book'
  },
  init() {
    let saved = 'cyber';
    try {
      saved = localStorage.getItem('quran_theme') || 'cyber';
    } catch(e) {}
    this.applyTheme(saved);
  },
  getTheme() {
    return document.body.getAttribute('data-theme') || 'cyber';
  },
  applyTheme(theme) {
    if (!this.themes.includes(theme)) theme = 'cyber';
    document.body.setAttribute('data-theme', theme);
    if (document.documentElement) {
      document.documentElement.setAttribute('data-theme', theme);
    }
    try {
      localStorage.setItem('quran_theme', theme);
    } catch(e) {}
    const iconEl = document.getElementById('theme-toggle-icon');
    const labelEl = document.getElementById('theme-toggle-label');
    if (iconEl) iconEl.textContent = this.themeIcons[theme] || '🌙';
    if (labelEl) labelEl.textContent = this.themeLabels[theme] || 'Theme';
    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeChoice === theme);
    });
  },
  toggleNextTheme() {
    const curr = this.getTheme();
    const idx = this.themes.indexOf(curr);
    const next = this.themes[(idx + 1) % this.themes.length];
    if (window.AudioSFX) window.AudioSFX.playClick();
    this.applyTheme(next);
  }
};
window.ThemeEngine = ThemeEngine;

// Mobile More Tools Bottom Sheet Controllers
window.openMobileMoreSheet = function() {
  const sheet = document.getElementById("mobile-more-sheet");
  if (sheet) {
    sheet.style.display = "flex";
    setTimeout(() => sheet.classList.add("open"), 10);
    if (window.AudioSFX) window.AudioSFX.playClick();
  }
};

window.closeMobileMoreSheet = function() {
  const sheet = document.getElementById("mobile-more-sheet");
  if (sheet) {
    sheet.classList.remove("open");
    setTimeout(() => { sheet.style.display = "none"; }, 250);
  }
};

/**
 * Quran Deep Analyzer - Master Bootloader & State Orchestrator
 * Defensive Component Bootloader Isolation (Workspace Directive 5)
 */

async function switchAppTab(tabName) {
  if (!tabName || !document.getElementById(`tab-${tabName}`)) {
    tabName = "ayahs";
  }
  if (window.AudioSFX) window.AudioSFX.playTab();

  // Trigger on-demand Zero-CORS bundle loading if tab needs heavy assets not yet loaded
  if (window.QuranBundleLoader && typeof window.QuranBundleLoader.ensureForTab === "function") {
    try {
      await window.QuranBundleLoader.ensureForTab(tabName);
    } catch (err) {
      console.warn("[BundleLoader] Warning loading assets for", tabName, err);
    }
  }

  const TAB_GROUPS = {
    ayahs: "read",
    search: "search",
    duas: "guides",
    commands: "guides",
    manners: "guides",
    studio: "corpus",
    thematic: "corpus",
    roots: "corpus",
    frequency: "corpus",
    surahs: "corpus",
    mutashabihat: "corpus",
    waqf: "corpus",
    notebook: "corpus"
  };

  const MORE_SUB_TABS = new Set(["manners", "studio", "thematic", "roots", "frequency", "surahs", "mutashabihat", "waqf", "notebook"]);

  const navBtns = document.querySelectorAll(".nav-tab-btn");
  navBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  // Update grouped desktop top-level pills & secondary group trays
  const groupName = TAB_GROUPS[tabName] || "read";
  document.querySelectorAll(".nav-group-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.group === groupName);
  });
  document.querySelectorAll(".nav-substrip").forEach(strip => {
    strip.classList.toggle("visible", strip.dataset.group === groupName);
  });

  document.querySelectorAll(".more-sheet-item[data-tab]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  const tabPanels = document.querySelectorAll(".tab-panel");
  tabPanels.forEach(panel => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });

  if (tabName !== "ayahs" && document.body.classList.contains("reader-focus-mode") && window.CorpusEngine && typeof window.CorpusEngine.toggleFocusMode === "function") {
    window.CorpusEngine.toggleFocusMode(false);
  }
  try { window.location.hash = tabName; } catch (e) {}
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (tabName === "search") {
    setTimeout(() => {
      const inp = document.getElementById("search-studio-input");
      if (inp && typeof inp.focus === "function") inp.focus();
    }, 60);
  }

  // Dynamic Cross-Frame Portal Title Synchronization
  try {
    const TAB_TITLE_MAP = {
      ayahs: { title: "Quran Deep Analyzer • Reader", icon: "📖", badge: "01 • Quran Reader" },
      search: { title: "Quran Deep Analyzer • Search", icon: "⚡", badge: "01 • Search" },
      commands: { title: "Quranic Commands & Injunctions", icon: "📜", badge: "01 • Commands" },
      manners: { title: "Quranic Manners & Social Ethics", icon: "🌿", badge: "01 • Manners" },
      duas: { title: "Quranic Duas Encyclopedia", icon: "🤲", badge: "01 • Duas" },
      studio: { title: "Quranic Analytics Studio", icon: "📊", badge: "01 • Analytics" }
    };
    const tabInfo = TAB_TITLE_MAP[tabName] || { title: "Quran Deep Analyzer", icon: "📖", badge: "01 • Scripture" };
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        type: "PORTAL_SYNC_TITLE",
        title: tabInfo.title,
        icon: tabInfo.icon,
        badge: tabInfo.badge
      }, "*");
    }
  } catch(e) {}

  // Synchronize 5-slot mobile bottom dock (Read | Search | Duas | Commands | More)
  const dockBtns = document.querySelectorAll(".mobile-dock-btn");
  dockBtns.forEach(btn => {
    if (btn.id === "dock-btn-more") {
      btn.classList.toggle("active", MORE_SUB_TABS.has(tabName));
    } else if (btn.dataset.tab === tabName) {
      btn.classList.add("active");
    } else if (tabName === "ayahs" && btn.id === "dock-btn-read") {
      btn.classList.add("active");
    } else if (tabName === "search" && btn.id === "dock-btn-search") {
      btn.classList.add("active");
    } else if (tabName === "duas" && btn.id === "dock-btn-duas") {
      btn.classList.add("active");
    } else if (tabName === "commands" && btn.id === "dock-btn-commands") {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Automatically close desktop header dropdowns & mobile bottom sheet on navigation
  if (window.closeAllHeaderDropdowns) window.closeAllHeaderDropdowns();
  if (window.closeMobileMoreSheet) window.closeMobileMoreSheet();

  // Floating Reading Controller visibility (Reader view only)
  const floatCtrl = document.getElementById("reading-floating-controller");
  if (floatCtrl) {
    floatCtrl.style.display = (tabName === "ayahs") ? "flex" : "none";
  }

  // Re-ensure dynamic engines render cleanly on activation
  if (tabName === "search") {
    if (window.QuranAISearchEngine && !window.QuranAISearchEngine._indexed && typeof window.QuranAISearchEngine.init === "function") {
      try { window.QuranAISearchEngine.init(); } catch (e) {}
    }
    if (window.SearchStudioEngine && typeof window.SearchStudioEngine.onActivated === "function") {
      window.SearchStudioEngine.onActivated();
    }
  }
  if (tabName === "roots" && window.MorphologyEngine) {
    if (!window.MorphologyEngine._initialized && typeof window.MorphologyEngine.init === "function") {
      try { window.MorphologyEngine.init(); } catch (e) {}
    }
    window.MorphologyEngine.onTabActivated();
  }
  if (tabName === "frequency" && window.TelemetryEngine) {
    if (!window.TelemetryEngine._initialized && typeof window.TelemetryEngine.init === "function") {
      try { await window.TelemetryEngine.init(); } catch (e) {}
    } else if (typeof window.TelemetryEngine.render === "function") {
      try { window.TelemetryEngine.render(); } catch (e) {}
    }
  }
  if (tabName === "studio" && window.AnalyticsStudio) {
    if (!window.AnalyticsStudio._initialized && typeof window.AnalyticsStudio.init === "function") {
      try { await window.AnalyticsStudio.init(); } catch (e) {}
    } else if (typeof window.AnalyticsStudio.render === "function") {
      try { window.AnalyticsStudio.render(); } catch (e) {}
    }
  }
  if (["surahs", "thematic", "mutashabihat", "waqf"].includes(tabName) && window.CorpusEngine) {
    if (typeof window.CorpusEngine.ensureStudyDataRendered === "function") {
      window.CorpusEngine.ensureStudyDataRendered();
    }
  }
  if (tabName === "notebook" && window.NotebookEngine) {
    window.NotebookEngine.render();
  }
  if (tabName === "manners" && window.MannersEngine) {
    window.MannersEngine.onTabActivated();
    if (typeof window.MannersEngine.syncQuickScrubber === 'function') {
      window.MannersEngine.syncQuickScrubber();
    }
  }
  if (tabName === "commands" && window.CommandsEngine) {
    window.CommandsEngine.onTabActivated();
    if (typeof window.CommandsEngine.syncQuickScrubber === 'function') {
      window.CommandsEngine.syncQuickScrubber();
    }
  }
  if (tabName === "duas" && window.DuasEngine) {
    window.DuasEngine.onTabActivated();
  }
  if (tabName === "ayahs" && window.CorpusEngine) {
    if (typeof window.CorpusEngine.syncQuickScrubber === 'function') {
      window.CorpusEngine.syncQuickScrubber();
    }
  }

  // Synchronize High-Velocity QuickScrubber Visibility
  if (window.QuickScrubber) {
    if (tabName === "ayahs" || tabName === "commands" || tabName === "manners") {
      window.QuickScrubber.show();
    } else {
      window.QuickScrubber.hide();
    }
  }

  if (window.NavigationHistory) {
    window.NavigationHistory.updateBanner();
  }
}
window.switchAppTab = switchAppTab;

function closeAllHeaderDropdowns() {
  document.querySelectorAll(".nav-dropdown-wrap.open").forEach(w => w.classList.remove("open"));
  document.querySelectorAll(".nav-dropdown-menu.open").forEach(m => m.classList.remove("open"));
  document.querySelectorAll(".nav-dropdown-trigger").forEach(t => t.setAttribute("aria-expanded", "false"));
}
window.closeAllHeaderDropdowns = closeAllHeaderDropdowns;

function initTabs() {
  document.querySelectorAll(".nav-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tabName = btn.dataset.tab;
      if (tabName) switchAppTab(tabName);
    });
  });

  // Desktop Header Popover Dropdown Menus (Guides & Study Tools)
  document.querySelectorAll(".nav-dropdown-trigger").forEach(trig => {
    trig.addEventListener("click", (e) => {
      e.stopPropagation();
      const wrap = trig.closest(".nav-dropdown-wrap");
      const menu = wrap && wrap.querySelector(".nav-dropdown-menu");
      if (!menu || !wrap) return;
      const willOpen = !menu.classList.contains("open");
      closeAllHeaderDropdowns();
      if (willOpen) {
        wrap.classList.add("open");
        menu.classList.add("open");
        trig.setAttribute("aria-expanded", "true");
        if (window.AudioSFX) window.AudioSFX.playClick();
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dropdown-wrap")) {
      closeAllHeaderDropdowns();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllHeaderDropdowns();
  });

  // Reader compact bar Options toggle
  const readerOptsBtn = document.getElementById("reader-options-toggle");
  const readerOptsDrawer = document.getElementById("reader-options-drawer");
  if (readerOptsBtn && readerOptsDrawer) {
    readerOptsBtn.addEventListener("click", () => {
      const open = readerOptsDrawer.classList.toggle("open");
      readerOptsBtn.classList.toggle("active", open);
      readerOptsBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (window.AudioSFX) window.AudioSFX.playClick();
    });
  }

  // Optional Reader Tajweed Key toggle (keeps front page calm even when Tajweed script is ON)
  const tjKeyBtn = document.getElementById("reader-tajweed-key-toggle");
  const tabAyahsEl = document.getElementById("tab-ayahs");
  if (tjKeyBtn && tabAyahsEl) {
    tjKeyBtn.addEventListener("click", () => {
      const open = tabAyahsEl.classList.toggle("tajweed-key-open");
      tjKeyBtn.classList.toggle("active", open);
      tjKeyBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (window.AudioSFX) window.AudioSFX.playClick();
    });
  }

  // Search compact bar Filters toggle
  const searchFiltersBtn = document.getElementById("search-filters-toggle");
  const searchFiltersDrawer = document.getElementById("search-filters-drawer");
  if (searchFiltersBtn && searchFiltersDrawer) {
    searchFiltersBtn.addEventListener("click", () => {
      const open = searchFiltersDrawer.classList.toggle("open");
      searchFiltersBtn.classList.toggle("active", open);
      searchFiltersBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (window.AudioSFX) window.AudioSFX.playClick();
    });
  }

  // Fallback top-level Desktop Group pills without dropdown trigger
  const GROUP_DEFAULT_TAB = {
    read: "ayahs",
    search: "search",
    guides: "duas",
    corpus: "studio"
  };
  document.querySelectorAll(".nav-group-btn:not(.nav-dropdown-trigger)").forEach(btn => {
    btn.addEventListener("click", () => {
      const g = btn.dataset.group;
      const defaultTab = GROUP_DEFAULT_TAB[g] || "ayahs";
      switchAppTab(defaultTab);
    });
  });

  // Mobile bottom dock buttons (tab triggers vs More sheet toggle)
  document.querySelectorAll(".mobile-dock-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (btn.id === "dock-btn-more") {
        window.openMobileMoreSheet();
        return;
      }
      const tabName = btn.dataset.tab;
      if (tabName) switchAppTab(tabName);
    });
  });

  // Mobile More Sheet sub-navigation items
  document.querySelectorAll(".more-sheet-item[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      const tabName = btn.dataset.tab;
      if (tabName) switchAppTab(tabName);
    });
  });

  const moreCloseBtn = document.getElementById("more-sheet-close");
  if (moreCloseBtn) {
    moreCloseBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.closeMobileMoreSheet();
    });
  }

  const moreSheetOverlay = document.getElementById("mobile-more-sheet");
  if (moreSheetOverlay) {
    moreSheetOverlay.addEventListener("click", (e) => {
      if (e.target === moreSheetOverlay) {
        window.closeMobileMoreSheet();
      }
    });
  }
}

function initModalHandlers() {
  const modal = document.getElementById("occurrence-modal");
  const closeBtn = document.getElementById("occ-modal-close");
  if (!modal) return;

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      if (window.AudioSFX) window.AudioSFX.playClick();
      modal.classList.remove("open");
    });
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("open");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      modal.classList.remove("open");
    }
  });
}

const NavigationHistory = {
  stack: [],

  init() {
    const returnBtn = document.getElementById("btn-return-to-origin");
    const stickyReturnBtn = document.getElementById("sticky-return-btn");
    const dismissBtn = document.getElementById("btn-dismiss-return");
    const floatingReturnBtn = document.getElementById("floating-return-pill");

    if (returnBtn) {
      returnBtn.addEventListener("click", () => {
        this.returnToOrigin();
      });
    }

    if (stickyReturnBtn) {
      stickyReturnBtn.addEventListener("click", () => {
        this.returnToOrigin();
      });
    }

    if (floatingReturnBtn) {
      floatingReturnBtn.addEventListener("click", () => {
        this.returnToOrigin();
      });
    }

    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.clear();
      });
    }

    // Browser and mobile hardware back navigation support
    window.addEventListener("popstate", (e) => {
      if (window.__qdaSkipReturn) return;
      if (this.hasContext()) {
        const currentTab = (document.querySelector(".nav-tab-btn.active") || {}).dataset?.tab;
        if (currentTab === "ayahs") {
          this.returnToOrigin();
        }
      }
    });

    // Keyboard shortcut: Alt+ArrowLeft
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.key === "ArrowLeft") {
        if (this.hasContext()) {
          const currentTab = (document.querySelector(".nav-tab-btn.active") || {}).dataset?.tab;
          if (currentTab === "ayahs") {
            e.preventDefault();
            this.returnToOrigin();
          }
        }
      }
    });

    this.updateBanner();
  },

  pushReturnContext(ctx) {
    const origin = (ctx.originTab === "analytics") ? "studio" : (ctx.originTab || "studio");
    this.stack.push({
      originTab: origin,
      originScrollY: typeof ctx.originScrollY === "number" ? ctx.originScrollY : window.scrollY,
      modalOpen: !!ctx.modalOpen,
      modalScrollTop: ctx.modalScrollTop || 0,
      restoreFn: typeof ctx.restoreFn === "function" ? ctx.restoreFn : null,
      label: ctx.label || "Previous Location"
    });
    this.updateBanner();

    // Push browser history state for seamless back gesture
    try {
      history.pushState({ isAyahJump: true }, "", "#ayahs");
    } catch (e) {}
  },

  hasContext() {
    return this.stack.length > 0;
  },

  getLatest() {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
  },

  popContext() {
    return this.stack.pop();
  },

  clear() {
    this.stack = [];
    this.updateBanner();
  },

  updateBanner() {
    const banner = document.getElementById("ayah-return-banner");
    const labelEl = document.getElementById("return-banner-text");
    const stickyReturnBtn = document.getElementById("sticky-return-btn");
    const stickyReturnLabel = document.getElementById("sticky-return-label");
    const returnDivider = document.querySelector(".sticky-divider.return-divider");
    const floatingPill = document.getElementById("floating-return-pill");
    const floatingLabel = document.getElementById("floating-return-label");

    const ctx = this.getLatest();
    const currentTab = (document.querySelector(".nav-tab-btn.active") || {}).dataset?.tab;

    if (ctx && currentTab === "ayahs") {
      if (banner) banner.style.display = "flex";
      if (labelEl) labelEl.textContent = ctx.label;
      if (stickyReturnBtn) {
        stickyReturnBtn.style.display = "inline-flex";
        if (stickyReturnLabel) {
          const shortLabel = ctx.label.length > 20 ? ctx.label.substring(0, 18) + '...' : ctx.label;
          stickyReturnLabel.textContent = `Back: ${shortLabel}`;
        }
      }
      if (returnDivider) returnDivider.style.display = "block";
      if (floatingPill) {
        floatingPill.style.display = "inline-flex";
        if (floatingLabel) {
          const shortLabel = ctx.label.length > 25 ? ctx.label.substring(0, 22) + '...' : ctx.label;
          floatingLabel.textContent = shortLabel;
        }
      }
    } else {
      if (banner) banner.style.display = "none";
      if (stickyReturnBtn) stickyReturnBtn.style.display = "none";
      if (returnDivider) returnDivider.style.display = "none";
      if (floatingPill) floatingPill.style.display = "none";
    }
  },

  returnToOrigin() {
    const ctx = this.popContext();
    if (!ctx) return;

    if (window.AudioSFX) window.AudioSFX.playTab();

    // 1. Custom restore hook (e.g. Morphology Root Inspector) or standard SPA tab switch
    if (typeof ctx.restoreFn === "function") {
      try { ctx.restoreFn(); } catch (e) {}
    } else {
      const targetTab = (ctx.originTab === "analytics") ? "studio" : (ctx.originTab || "studio");
      if (window.switchAppTab) {
        window.switchAppTab(targetTab);
      }
    }

    // 2. Restore window scroll position and modal state
    setTimeout(() => {
      window.scrollTo({ top: ctx.originScrollY, behavior: "smooth" });

      if (ctx.modalOpen) {
        const modal = document.getElementById("occurrence-modal");
        const modalBody = document.getElementById("occ-modal-body");
        if (modal) {
          modal.classList.add("open");
          if (modalBody && typeof ctx.modalScrollTop === "number") {
            setTimeout(() => {
              modalBody.scrollTop = ctx.modalScrollTop;
            }, 60);
          }
        }
      }
    }, 120);

    this.updateBanner();
  }
};
window.NavigationHistory = NavigationHistory;

function normalizeArabicUrdu(str) {
  if (!str) return "";
  return String(str)
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") // Diacritics / Harakat
    .replace(/\u0640/g, "") // Tatweel
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627") // Alif variants
    .replace(/[\u06CC\u0649\u0626]/g, "\u064A") // Yeh variants
    .replace(/\u06A9/g, "\u0643") // Kaf variants
    .replace(/[\u06C1\u06C2\u0629]/g, "\u0647") // Heh variants
    .replace(/\u0624/g, "\u0648") // Waw variants
    .trim()
    .toLowerCase();
}

const FAMOUS_AYAT = [
  { keywords: ["kursi", "kursiy", "كرسي", "الكرسي", "ayatul kursi", "آیت الکرسی"], surah: 2, ayah: 255, name: "Ayat al-Kursi (آيَةُ الْكُرْسِي)", title: "The Throne Verse", subtitle: "Surah Al-Baqarah 2:255 • Master verse of Divine Majesty & Protection" },
  { keywords: ["amanar rasool", "rasul", "امن الرسول", "آمن الرسول"], surah: 2, ayah: 285, name: "Amanar Rasool (آمَنَ الرَّسُولُ)", title: "Closing of Surah Al-Baqarah", subtitle: "Surah Al-Baqarah 2:285–286 • Nightly protection & supplication" },
  { keywords: ["nur", "noor", "نور", "النور", "ayat an-nur"], surah: 24, ayah: 35, name: "Ayat an-Nur (آيَةُ النُّور)", title: "Parable of the Divine Light", subtitle: "Surah An-Nur 24:35 • Allah is the Light of the heavens & earth" },
  { keywords: ["shifa", "شفاء", "healing"], surah: 9, ayah: 14, name: "Ayat ash-Shifa (آيَةُ الشِّفَاء)", title: "Verse of Spiritual & Physical Healing", subtitle: "Surah At-Tawbah 9:14 • Healing for the breasts of believers" },
  { keywords: ["birr", "righteousness", "بر"], surah: 2, ayah: 177, name: "Ayat al-Birr (آيَةُ الْبِرّ)", title: "The Essence of True Righteousness", subtitle: "Surah Al-Baqarah 2:177 • Complete standard of faith, charity & integrity" },
  { keywords: ["mulk", "kingdom", "مالك الملك", "qulillahumma"], surah: 3, ayah: 26, name: "Ayat al-Mulk (آيَةُ الْمُلْك)", title: "Sovereignty of Allah", subtitle: "Surah Ali 'Imran 3:26 • Sovereign Owner of all dominion" }
];

const spotlightEscape = (str) => String(str === null || str === undefined ? '' : str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/**
 * OmnisearchEngine - Instant 0 KB Ctrl+K / "/" Spotlight Quick-Jump Command Palette
 * Resolves verse coordinates, Surahs, Paras, famous Ayat and studio actions locally in <5ms
 * (no corpus download). Free-text phrase searches hand off to the full-page Search Studio.
 * The header Search Bar still opens full-page Search Studio directly.
 */
const OmnisearchEngine = {
  isOpen: false,
  selectedIndex: -1,
  results: [],
  _bound: false,
  _domBound: false,

  init() {
    if (this._bound) return;
    this._bound = true;

    document.addEventListener("keydown", (e) => {
      const key = String(e.key || "").toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        e.preventDefault();
        if (this.isOpen) this.close(); else this.open();
        return;
      }
      if (this.isOpen && e.key === "Escape") {
        e.preventDefault();
        this.close();
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !this.isOpen) {
        const ae = document.activeElement;
        const tag = ae ? ae.tagName : "";
        const editable = !!(ae && ae.isContentEditable);
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || editable) return;
        const freqTab = document.getElementById("tab-frequency");
        if (freqTab && freqTab.classList.contains("active") && document.getElementById("freq-search-input")) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.open();
      }
    });
  },

  ensureDom() {
    let modal = document.getElementById("omnisearch-modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "omnisearch-modal";
    modal.className = "spotlight-overlay";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Quick Jump Command Palette");
    modal.style.display = "none";
    modal.innerHTML = `
      <div class="spotlight-card">
        <div class="spotlight-input-row">
          <span class="spotlight-icon" aria-hidden="true">&#8981;</span>
          <input id="omnisearch-input" class="spotlight-input" type="text" autocomplete="off" spellcheck="false" aria-label="Quick jump to verse, Surah, Para or action" placeholder="Jump to 2:255, Yaseen, Para 30, or run an action...">
          <kbd class="spotlight-esc">Esc</kbd>
        </div>
        <div id="omnisearch-transliteration-bar" class="spotlight-translit-bar" style="display:none;"></div>
        <div id="omnisearch-results" class="spotlight-results" role="listbox" aria-label="Quick jump results"></div>
        <div class="spotlight-footer"><span>&#8593;&#8595; Navigate</span><span>&#8629; Select</span><span>Esc Close</span></div>
      </div>`;
    document.body.appendChild(modal);
    this.bindDom(modal);
    return modal;
  },

  bindDom(modal) {
    if (this._domBound) return;
    this._domBound = true;
    const input = modal.querySelector("#omnisearch-input");
    const results = modal.querySelector("#omnisearch-results");

    input.addEventListener("input", (e) => {
      const val = e.target.value;
      this.renderTransliterationBar(val);
      this.executeSearch(val);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        this.navigateResults(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.navigateResults(-1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        this.selectResult(this.selectedIndex);
      } else if (e.key === "Escape") {
        e.preventDefault();
        this.close();
      }
    });
    modal.addEventListener("mousedown", (e) => {
      if (e.target === modal) this.close();
    });
    results.addEventListener("click", (e) => {
      const item = e.target.closest(".omni-item");
      if (item) this.selectResult(parseInt(item.dataset.index, 10));
    });
    results.addEventListener("mousemove", (e) => {
      const item = e.target.closest(".omni-item");
      if (!item) return;
      const idx = parseInt(item.dataset.index, 10);
      if (idx !== this.selectedIndex) this.setSelected(idx, false);
    });
  },

  open() {
    const modal = this.ensureDom();
    this.isOpen = true;
    modal.style.display = "flex";
    if (window.AudioSFX) window.AudioSFX.playClick();
    const input = document.getElementById("omnisearch-input");
    if (input) {
      input.value = "";
      setTimeout(() => input.focus(), 30);
    }
    this.renderTransliterationBar("");
    this.executeSearch("");
  },

  close() {
    const modal = document.getElementById("omnisearch-modal");
    this.isOpen = false;
    if (modal) modal.style.display = "none";
  },

  // Phonetic folding so spellings like "yaseen" / "Ya-Sin" / "ya sin" or "baqara" / "Al-Baqarah" all match
  foldName(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .replace(/ee|ii|ea/g, "i")
      .replace(/oo|uu|ou/g, "u")
      .replace(/aa/g, "a")
      .replace(/(.)\1+/g, "$1");
  },

  getSurahList() {
    if (window.CorpusEngine && window.CorpusEngine.surahsTelemetry && window.CorpusEngine.surahsTelemetry.length) {
      return window.CorpusEngine.surahsTelemetry;
    }
    return (window.QURAN_BOOT_META && window.QURAN_BOOT_META.surahsTelemetry) || [];
  },

  getParaList() {
    if (window.CorpusEngine && window.CorpusEngine.paras && window.CorpusEngine.paras.length) {
      return window.CorpusEngine.paras;
    }
    return window.QURAN_PARAS || (window.QURAN_BOOT_META && window.QURAN_BOOT_META.paras) || [];
  },

  currentTabName() {
    const panel = document.querySelector(".tab-panel.active");
    return panel && panel.id ? panel.id.replace("tab-", "") : "ayahs";
  },

  jumpTo(surahId, ayahNum, label) {
    const origin = this.currentTabName();
    if (origin !== "ayahs" && window.NavigationHistory && typeof window.NavigationHistory.pushReturnContext === "function") {
      window.NavigationHistory.pushReturnContext({ originTab: origin, originScrollY: window.scrollY, label: label || "Previous Location" });
    }
    if (window.CorpusEngine) window.CorpusEngine.jumpToAyah(surahId, ayahNum);
  },

  getActions() {
    return [
      { title: "Toggle Focus Mode", subtitle: "Distraction-free Mushaf reading", keys: "focus mode distraction zen reading",
        run: async () => {
          if (window.switchAppTab) await window.switchAppTab("ayahs");
          if (window.CorpusEngine) window.CorpusEngine.toggleFocusMode();
        } },
      { title: "Play Current Surah", subtitle: "Recite from Ayah 1 with the Tartil companion", keys: "play recite audio listen tartil",
        run: () => {
          const sId = window.CorpusEngine ? window.CorpusEngine.activeSurahId : 1;
          if (window.AudioTartilCompanion) window.AudioTartilCompanion.play(sId, 1);
        } },
      { title: "Open Study Vault", subtitle: "Notes, bookmarks & JSON backup", keys: "vault notes bookmarks saved starred backup notebook",
        run: () => { if (window.switchAppTab) window.switchAppTab("notebook"); } },
      { title: "Theme: Cyber Dark", subtitle: "Switch app theme", keys: "theme cyber dark night",
        run: () => { if (window.ThemeEngine) window.ThemeEngine.applyTheme("cyber"); } },
      { title: "Theme: Pure OLED", subtitle: "True-black battery saver", keys: "theme oled black amoled",
        run: () => { if (window.ThemeEngine) window.ThemeEngine.applyTheme("oled"); } },
      { title: "Theme: Book Parchment", subtitle: "Warm paper reading theme", keys: "theme parchment book paper light",
        run: () => { if (window.ThemeEngine) window.ThemeEngine.applyTheme("parchment"); } },
      { title: "Download Offline Quran Pack", subtitle: "Cache all 114 Surahs for airplane-mode reading", keys: "offline download cache pack airplane",
        run: () => {
          if (typeof window.openGlobalDisplayModal === "function") window.openGlobalDisplayModal();
          if (window.DisplaySettings && window.DisplaySettings.startOfflineDownload) window.DisplaySettings.startOfflineDownload();
        } },
      { title: "Mute / Unmute UI Sounds", subtitle: "Toggle button and tab sound effects", keys: "mute sound sfx unmute audio effects",
        run: () => {
          const muted = window.AudioSFX && window.AudioSFX.isMuted && window.AudioSFX.isMuted();
          if (window.DisplaySettings) window.DisplaySettings.setSfxEnabled(!!muted);
        } },
      { title: "Open Tajweed Rule Book", subtitle: "Colour key and madrasa rules", keys: "tajweed rules book guide colour color",
        run: () => { if (typeof window.openTajweedGuideModal === "function") window.openTajweedGuideModal(); } },
      { title: "Open User Manual", subtitle: "Features, fonts and shortcuts", keys: "manual help guide shortcuts user",
        run: () => { if (typeof window.openUserGuideModal === "function") window.openUserGuideModal(); } }
    ].map(a => ({ category: "Action", categoryClass: "prophet", title: a.title, subtitle: a.subtitle, keys: a.keys, action: a.run }));
  },

  buildResults(rawQuery) {
    const raw = String(rawQuery || "").trim();
    const q = raw.toLowerCase();
    const qNorm = normalizeArabicUrdu(raw);
    const out = [];
    const surahs = this.getSurahList();
    const sName = (id) => {
      const s = surahs.find(x => x.id === id);
      return s ? s.name_roman : `Surah ${id}`;
    };

    if (!q) {
      try {
        const saved = JSON.parse(localStorage.getItem("quran_last_read") || "{}");
        if (saved.surah && (saved.surah > 1 || saved.ayah > 1)) {
          out.push({ category: "Resume", categoryClass: "verse", title: `Resume reading ${sName(saved.surah)} ${saved.surah}:${saved.ayah || 1}`, subtitle: "Continue where you left off",
            action: () => this.jumpTo(saved.surah, saved.ayah || 1, "Previous Location") });
        }
      } catch (e) {}
      FAMOUS_AYAT.slice(0, 4).forEach(fa => {
        out.push({ category: "Famous Ayah", categoryClass: "verse", title: `${fa.name} [${fa.surah}:${fa.ayah}]`, subtitle: fa.subtitle,
          action: () => this.jumpTo(fa.surah, fa.ayah, fa.name) });
      });
      this.getActions().slice(0, 6).forEach(a => out.push(a));
      return out;
    }

    // 1. Direct verse coordinate (2:255, surah 18 ayah 10, 36 58)
    const coord = raw.match(/^(?:surah\s*)?(\d{1,3})\s*[:\s,.]\s*(?:ayah\s*)?(\d{1,3})$/i);
    if (coord) {
      const sId = parseInt(coord[1], 10);
      const aNo = parseInt(coord[2], 10);
      const meta = surahs.find(x => x.id === sId);
      if (sId >= 1 && sId <= 114 && aNo >= 1 && (!meta || !meta.total_ayat || aNo <= meta.total_ayat)) {
        out.push({ category: "Verse", categoryClass: "verse", title: `Jump to ${sName(sId)} ${sId}:${aNo}`, subtitle: "Direct scripture coordinate",
          action: () => this.jumpTo(sId, aNo, `${sName(sId)} ${sId}:${aNo}`) });
      }
    }

    // 2. Famous Ayat
    FAMOUS_AYAT.forEach(fa => {
      const hit = fa.keywords.some(kw => {
        const k = String(kw).toLowerCase();
        return (q.length >= 3 && k.includes(q)) || (k.length >= 4 && q.includes(k));
      });
      if (hit) {
        out.push({ category: "Famous Ayah", categoryClass: "verse", title: `${fa.name} [${fa.surah}:${fa.ayah}]`, subtitle: fa.subtitle,
          action: () => this.jumpTo(fa.surah, fa.ayah, fa.name) });
      }
    });

    // 3. Surahs
    const qDash = q.replace(/-/g, " ");
    const qFold = this.foldName(q);
    surahs.filter(s => {
      const rn = String(s.name_roman || "").toLowerCase().replace(/-/g, " ");
      const arNorm = normalizeArabicUrdu(s.name_ar);
      return rn.includes(qDash) || String(s.id) === q ||
        (qFold.length >= 3 && this.foldName(s.name_roman).includes(qFold)) ||
        (qNorm && arNorm && arNorm.includes(qNorm)) ||
        (s.meaning_en && String(s.meaning_en).toLowerCase().includes(q));
    }).slice(0, 6).forEach(s => {
      out.push({ category: `Surah #${s.id}`, categoryClass: "surah", title: `${s.id}. ${s.name_roman} (${s.name_ar})`,
        subtitle: `${/\u0645\u062f\u0646|madani/i.test(String(s.place || "")) ? "Madani" : "Makki"} \u2022 ${s.total_ayat} Ayat${s.meaning_en ? " \u2022 " + s.meaning_en : ""}`,
        action: () => this.jumpTo(s.id, 1, s.name_roman) });
    });

    // 4. Paras / Juz
    this.getParaList().filter(p => {
      const rn = String(p.name_roman || "").toLowerCase().replace(/-/g, " ");
      const arNorm = normalizeArabicUrdu(p.name_ar);
      return rn.includes(qDash) || String(p.para) === q || q === `para ${p.para}` || q === `juz ${p.para}` ||
        (qNorm && arNorm && arNorm.includes(qNorm));
    }).slice(0, 4).forEach(p => {
      out.push({
        category: `Para #${p.para}`,
        categoryClass: "para",
        title: `Para ${p.para}: ${p.name_roman} (${p.name_ar})`,
        subtitle: `Starts at Surah ${p.start_surah}:${p.start_ayah}`,
        action: () => { if (window.CorpusEngine) window.CorpusEngine.jumpToPara(p.para); }
      });
    });

    // 5. Studio actions
    const tokens = q.split(/\s+/).filter(Boolean);
    this.getActions().filter(a => {
      const hay = `${a.title} ${a.keys}`.toLowerCase();
      return tokens.every(t => hay.includes(t));
    }).slice(0, 4).forEach(a => out.push(a));

    // 6. Full-corpus Search Studio handoff (always last)
    out.push({
      category: "Search",
      categoryClass: "word",
      title: `Search all 6,236 Ayat & Tafsir for "${raw}" in Search Studio`,
      subtitle: "Press Enter to open the full-page Search Studio",
      action: async () => {
        if (typeof window.switchAppTab === "function") await window.switchAppTab("search");
        setTimeout(() => {
          const eng = window.SearchStudioEngine;
          if (eng && typeof eng.applyTopicQuery === "function") eng.applyTopicQuery(raw);
        }, 120);
      }
    });
    return out;
  },

  executeSearch(rawQuery) {
    const container = document.getElementById("omnisearch-results");
    if (!container) return;
    this.results = this.buildResults(rawQuery);
    this.selectedIndex = this.results.length ? 0 : -1;
    this.renderItems(container);
  },

  renderItems(container) {
    const escapeHtml = spotlightEscape;
    container.innerHTML = this.results.map((item, idx) => `
      <div class="omni-item${idx === this.selectedIndex ? " selected" : ""}" data-index="${idx}" role="option" aria-selected="${idx === this.selectedIndex ? "true" : "false"}">
        <div class="omni-item-left">
          <span class="omni-category-badge ${escapeHtml(item.categoryClass || "word")}">${escapeHtml(item.category)}</span>
          <div style="min-width: 0;">
            <div class="omni-item-title">${escapeHtml(item.title)}</div>
            <div class="omni-item-desc">${escapeHtml(item.subtitle)}</div>
          </div>
        </div>
        <div class="omni-item-right">&#8629;</div>
      </div>
    `).join("");
  },

  setSelected(idx, scroll) {
    this.selectedIndex = idx;
    const items = document.querySelectorAll("#omnisearch-results .omni-item");
    items.forEach((el, i) => {
      const on = i === idx;
      el.classList.toggle("selected", on);
      el.setAttribute("aria-selected", on ? "true" : "false");
      if (on && scroll) el.scrollIntoView({ block: "nearest" });
    });
  },

  navigateResults(delta) {
    if (!this.results.length) return;
    const next = (this.selectedIndex + delta + this.results.length) % this.results.length;
    this.setSelected(next, true);
  },

  selectResult(idx) {
    if (idx < 0 || idx >= this.results.length) {
      if (!this.results.length) return;
      idx = 0;
    }
    const item = this.results[idx];
    if (!item || typeof item.action !== "function") return;
    if (window.AudioSFX) window.AudioSFX.playTab();
    this.close();
    try {
      const r = item.action();
      if (r && typeof r.catch === "function") r.catch(() => {});
    } catch (err) {
      console.warn("[Spotlight] action failed:", err);
    }
  },

  renderTransliterationBar(val) {
    const bar = document.getElementById("omnisearch-transliteration-bar");
    if (!bar) return;
    const q = String(val || "").trim();
    if (!q || !window.RomanUrduTranslator || typeof window.RomanUrduTranslator.getSmartPills !== "function") {
      bar.style.display = "none";
      bar.innerHTML = "";
      return;
    }
    const escapeHtml = spotlightEscape;
    const data = window.RomanUrduTranslator.getSmartPills(q);
    if (!data || !data.pills || !data.pills.length) {
      bar.style.display = "none";
      bar.innerHTML = "";
      return;
    }
    let html = "";
    for (const pill of data.pills) {
      const safeLabel = escapeHtml(pill.label);
      const safeVal = escapeHtml(pill.value || pill.text || "");
      if (pill.type === "lang") {
        html += `<span class="trans-lang-tag">${safeLabel}</span>`;
      } else {
        html += `<button type="button" class="trans-chip-en" data-val="${safeVal}" title="1-Tap Search">${safeLabel}</button>`;
      }
    }
    bar.style.display = "flex";
    bar.innerHTML = html;
    bar.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const input = document.getElementById("omnisearch-input");
        const v = btn.getAttribute("data-val");
        if (input && v) {
          input.value = v;
          input.focus();
          this.executeSearch(v);
        }
      });
    });
  }
};
window.OmnisearchEngine = OmnisearchEngine;
window.openOmnisearch = () => OmnisearchEngine.open();
window.closeOmnisearch = () => OmnisearchEngine.close();

function initTelemetryToolbar() {
  const toggleBtn = document.getElementById("toggle-telemetry-btn");
  const banner = document.getElementById("global-metrics-banner");
  const btnIcon = document.getElementById("telemetry-btn-icon");
  const btnText = document.getElementById("telemetry-btn-text");
  if (!toggleBtn || !banner) return;

  toggleBtn.addEventListener("click", () => {
    if (window.AudioSFX) window.AudioSFX.playClick();
    const isCollapsed = banner.classList.contains("collapsed");
    if (isCollapsed) {
      banner.classList.remove("collapsed");
      banner.classList.remove("user-pinned-closed");
      banner.classList.add("user-pinned-open");
      if (btnIcon) btnIcon.textContent = "▲";
      if (btnText) btnText.textContent = "Collapse Telemetry";
    } else {
      banner.classList.add("collapsed");
      banner.classList.remove("user-pinned-open");
      banner.classList.add("user-pinned-closed");
      if (btnIcon) btnIcon.textContent = "▼";
      if (btnText) btnText.textContent = "Show Telemetry";
    }
  });
}

function bootApp() {
  try {
    if (window.self !== window.top) {
      document.body.classList.add("portal-iframe");
    }
  } catch (e) {}
  // Horizontal mouse-wheel delegation for sleek single-row tab ribbon
  try {
    const navTier = document.querySelector('nav.app-nav-tier');
    if (navTier) {
      navTier.addEventListener('wheel', (evt) => {
        if (evt.deltaY !== 0 && navTier.scrollWidth > navTier.clientWidth) {
          evt.preventDefault();
          navTier.scrollLeft += evt.deltaY;
        }
      }, { passive: false });
    }
  } catch(e) {}

  console.log("[BOOT] Starting Quran Deep Analyzer bootloader...");

  const modules = [
    { name: "ThemeEngine", init: () => window.ThemeEngine && window.ThemeEngine.init() },
    { name: "DisplaySettings", init: () => window.DisplaySettings && window.DisplaySettings.init() },
    { name: "AudioSFX", init: () => window.AudioSFX && window.AudioSFX.init() },
    { name: "Tabs", init: () => initTabs() },
    { name: "TelemetryToolbar", init: () => initTelemetryToolbar() },
    { name: "ModalHandlers", init: () => initModalHandlers() },
    { name: "ReaderSpotlight", init: () => window.ReaderSpotlight && window.ReaderSpotlight.init() },
    { name: "QuranAISearchEngine", init: () => window.QuranAISearchEngine && window.QuranAISearchEngine.init() },
    { name: "OmnisearchEngine", init: () => window.OmnisearchEngine && window.OmnisearchEngine.init() },
    { name: "NavigationHistory", init: () => window.NavigationHistory && window.NavigationHistory.init() },
    { name: "TelemetryEngine", init: () => window.TelemetryEngine && window.TelemetryEngine.init() },
    { name: "CorpusEngine", init: () => window.CorpusEngine && window.CorpusEngine.init() },
    { name: "AnalyticsStudio", init: () => window.AnalyticsStudio && window.AnalyticsStudio.init() },
    { name: "MorphologyEngine", init: () => window.MorphologyEngine && window.MorphologyEngine.init() },
    { name: "AudioTartilCompanion", init: () => window.AudioTartilCompanion && window.AudioTartilCompanion.init() },
    { name: "TajweedEngine", init: () => window.TajweedEngine && window.TajweedEngine.init() },
    { name: "NotebookEngine", init: () => window.NotebookEngine && window.NotebookEngine.init() },
    { name: "CommandsEngine", init: () => window.CommandsEngine && window.CommandsEngine.init() },
    { name: "MannersEngine", init: () => window.MannersEngine && window.MannersEngine.init() },
    { name: "DuasEngine", init: () => window.DuasEngine && window.DuasEngine.init() }
  ];

  modules.forEach(mod => {
    try {
      mod.init();
      console.log(`[BOOT] ✓ ${mod.name} initialized successfully.`);
    } catch (err) {
      console.error(`[CRITICAL] Failure in module ${mod.name}:`, err);
    }
  });

  console.log("[BOOT] Application successfully mounted.");

  // Ensure initial route defaults cleanly to Reader (#ayahs) or explicit hash
  try {
    const hash = (window.location.hash || "").replace('#', '').split('?')[0];
    if (hash && document.getElementById(`tab-${hash}`)) {
      switchAppTab(hash);
    } else {
      switchAppTab("ayahs");
    }
  } catch(e) {}

  // Idle background pre-warming of secondary bundles (Phase 5)
  if (window.QuranBundleLoader && typeof window.QuranBundleLoader.prewarmIdle === "function") {
    window.QuranBundleLoader.prewarmIdle();
  }

  // Handle URL parameters for deep-linking (e.g. from manners.html?surah=2&ayah=83#ayahs)
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const surahParam = urlParams.get("surah");
    const ayahParam = urlParams.get("ayah");
    const fromParam = urlParams.get("from");
    if (surahParam && window.CorpusEngine) {
      const sId = parseInt(surahParam, 10);
      const aNum = ayahParam ? parseInt(ayahParam, 10) : 1;
      if (window.NavigationHistory && fromParam) {
        let originTab = "search";
        let label = "Previous Location";
        if (fromParam === "manners") {
          originTab = "manners";
          label = "Quranic Manners (67)";
        } else if (fromParam === "commands") {
          originTab = "commands";
          label = "Divine Commands (80)";
        } else if (fromParam === "duas") {
          originTab = "duas";
          label = "Quranic Duas (78)";
        }
        window.NavigationHistory.pushReturnContext({
          originTab,
          originScrollY: 0,
          label
        });
      }
      setTimeout(() => {
        window.CorpusEngine.jumpToAyah(sId, aNum);
      }, 250);
    }
  } catch (e) {
    console.warn("[BOOT] Deep link parse warning:", e);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApp);
} else {
  bootApp();
}
