/**
 * ============================================================================
 * Quran Deep Analyzer - Native Full-Page Live Search Studio
 * (js/search-studio.js)
 * ============================================================================
 * High-performance, client-side first Live Search Studio engineered under
 * Antigravity Workspace Directives.
 *
 * Architectural Features:
 *  1. Native Full-Page Studio Canvas (#tab-search) — Zero cramped modal popups.
 *  2. Real-time debounced (<10ms) live search across all 6,236 canonical Ayat.
 *  3. Full-width luxury scripture cards with Grand Arabic Calligraphy (>=2.25rem),
 *     highlighted English translations (<mark class="search-highlight">), and
 *     Urdu Kanzul Iman in Nastaliq.
 *  4. Inline 1-Tap Expandable Exegesis (Sirat-ul-Jinan Tafsir Drawer) preserving
 *     search context without navigating away.
 *  5. Dual multi-filter toolbars: Corpus Categories & Revelation (Makki/Madani).
 *  6. Celebrated default state with quick-access thematic discovery pills.
 *  7. Directive 5 & 7 Compliant (Defensive isolation, Web Audio procedural SFX).
 * ============================================================================
 */

(function (global) {
  'use strict';

  if (typeof window === 'undefined') {
    global.window = global;
  }

  // --- 1. PROCEDURAL ACOUSTIC FEEDBACK (Directive 7 Compliant) ---
  const StudioSound = {
    playClick() {
      if (window.AudioSFX && typeof window.AudioSFX.playClick === 'function') {
        window.AudioSFX.playClick();
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(580, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.025);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.025);
      } catch (e) {}
    },
    playTab() {
      if (window.AudioSFX && typeof window.AudioSFX.playTab === 'function') {
        window.AudioSFX.playTab();
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      } catch (e) {}
    }
  };

  // --- 2. CELEBRATED DISCOVERY TOPICS & AYAT ---
  const CELEBRATED_TOPICS = [
    { title: "Patience & Perseverance", ar: "الصبر", query: "patient" },
    { title: "Parents & Filial Piety", ar: "الوالدين", query: "parents" },
    { title: "Gratitude & Thankfulness", ar: "الشكر", query: "gratitude" },
    { title: "Forgiveness & Mercy", ar: "المغفرة", query: "forgiveness" },
    { title: "The Straight Path", ar: "الصراط المستقيم", query: "straight path" },
    { title: "Charity & Spending", ar: "الإنفاق", query: "charity" },
    { title: "Paradise & Gardens", ar: "الجنة", query: "paradise" },
    { title: "Day of Judgment", ar: "يوم القيامة", query: "day of judgment" }
  ];

  const CELEBRATED_VERSES = [
    {
      surahId: 1,
      ayahNum: 1,
      surahRoman: "Al-Fatihah",
      surahAr: "الفاتحة",
      rev: "makki",
      arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      english: "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
      urdu: "اللہ کے نام سے شروع جو نہایت مہربان رحمت والا۔",
      urKanzulIman: "اللہ کے نام سے شروع جو نہایت مہربان رحمت والا۔",
      urKanzulIrfan: "اللہ کے نام سے شروع جو نہایت مہربان، ہمیشہ رحم فرمانے والا ہے۔"
    },
    {
      surahId: 1,
      ayahNum: 6,
      surahRoman: "Al-Fatihah",
      surahAr: "الفاتحة",
      rev: "makki",
      arabic: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
      english: "Guide us on the Straight Path.",
      urdu: "ہم کو سیدھا راستہ چلا۔",
      urKanzulIman: "ہم کو سیدھا راستہ چلا۔",
      urKanzulIrfan: "ہمیں  سیدھے راستے پر چلا۔"
    },
    {
      surahId: 2,
      ayahNum: 255,
      surahRoman: "Al-Baqarah",
      surahAr: "البقرة",
      rev: "madani",
      arabic: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ",
      english: "Allah - there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.",
      urdu: "اللہ ہے جس کے سوا کسی کی بندگی نہیں وہ آپ زندہ اوروں کا قائم رکھنے والا اسے نہ اونگھ آئے نہ نیند اسی کا ہے جو کچھ آسمانوں میں ہے اور جو کچھ زمین میں۔",
      urKanzulIman: "اللہ ہے جس کے سوا کسی کی بندگی نہیں وہ آپ زندہ اوروں کا قائم رکھنے والا اسے نہ اونگھ آئے نہ نیند اسی کا ہے جو کچھ آسمانوں میں ہے اور جو کچھ زمین میں۔",
      urKanzulIrfan: "اللہ  وہ ہے جس کے سوا کوئی معبود نہیں، وہ خود زندہ ہے ، دوسروں  کو قائم رکھنے والاہے، اسے نہ اونگھ آتی ہے اور نہ نیند ، جو کچھ آسمانوں  میں  ہے اور جو کچھ زمین میں  سب اسی کا ہے ۔"
    },
    {
      surahId: 2,
      ayahNum: 285,
      surahRoman: "Al-Baqarah",
      surahAr: "البقرة",
      rev: "madani",
      arabic: "آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ",
      english: "The Messenger has believed in what was revealed to him from his Lord, and [so have] the believers. All of them have believed in Allah and His angels and His books and His messengers.",
      urdu: "رسول ایمان لایا اس پر جو اس کے رب کے پاس سے اس پر اترا اور مسلمان سب نے مانا اللہ اور اس کے فرشتوں اور اس کی کتابوں اور اس کے رسولوں کو۔",
      urKanzulIman: "رسول ایمان لایا اس پر جو اس کے رب کے پاس سے اس پر اترا اور مسلمان سب نے مانا اللہ اور اس کے فرشتوں اور اس کی کتابوں اور اس کے رسولوں کو۔",
      urKanzulIrfan: "رسول اس پر ایمان لایا جو اس کے رب کی طرف سے اس کی طرف نازل کیا گیا اور مسلمان بھی۔ سب اللہ  پراور اس کے فرشتوں  اور اس کی کتابوں  اور اس کے رسولوں  پر ایمان لائے۔"
    },
    {
      surahId: 24,
      ayahNum: 35,
      surahRoman: "An-Nur",
      surahAr: "النور",
      rev: "madani",
      arabic: "اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ ۚ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ۖ الْمِصْبَاحُ فِي زُجَاجَةٍ ۖ الزُّجَاجَةُ كَأَنَّهَا كَوْكَبٌ دُرِّيٌّ",
      english: "Allah is the Light of the heavens and the earth. The example of His light is like a niche within which is a lamp, the lamp is within glass, the glass as if it were a pearly white star.",
      urdu: "اللہ نور ہے آسمانوں اور زمین کا اس کے نور کی مثال ایسی جیسے ایک طاق کہ اس میں چراغ ہے وہ چراغ ایک فانوس میں ہے فانوس گویا ایک موتی کا سا چمکتا ستارہ۔",
      urKanzulIman: "اللہ نور ہے آسمانوں اور زمین کا اس کے نور کی مثال ایسی جیسے ایک طاق کہ اس میں چراغ ہے وہ چراغ ایک فانوس میں ہے فانوس گویا ایک موتی کا سا چمکتا ستارہ۔",
      urKanzulIrfan: "اللہ  آسمانوں   اور زمینوں   کو روشن کرنے والا ہے۔ اس کے نور کی مثال ایسی ہے جیسے ایک طاق ہو جس میں   چراغ ہے، وہ چراغ ایک فانوس میں   ہے، وہ فانوس گویا ایک موتی کی طرح چمکتا ہوا ستارہ ہے۔"
    },
    {
      surahId: 52,
      ayahNum: 16,
      surahRoman: "At-Tur",
      surahAr: "الطور",
      rev: "makki",
      arabic: "اصْلَوْهَا فَاصْبِرُوا أَوْ لَا تَصْبِرُوا سَوَاءٌ عَلَيْكُمْ ۖ إِنَّمَا تُجْزَوْنَ مَا كُنْتُمْ تَعْمَلُونَ",
      english: "[Enter to] burn therein; then be patient or impatient - it is all the same for you. You are only being recompensed for what you used to do.",
      urdu: "اس میں جاؤ اب چاہے صبر کرو یا نہ کرو سب تم پر ایک سا ہے تمہیں اسی کا بدلہ ملے گا جو تم کرتے تھے۔",
      urKanzulIman: "اس میں جاؤ اب چاہے صبر کرو یا نہ کرو سب تم پر ایک سا ہے تمہیں اسی کا بدلہ ملے گا جو تم کرتے تھے۔",
      urKanzulIrfan: "اس میں   داخل ہوجاؤ،تو اب چاہے صبر کرو یا نہ کرو، سب تم پربرابر ہے، تمہیں   اسی کا بدلہ دیا جارہا ہے جو تم کرتے تھے۔"
    }
  ];

  // --- 3. MASTER SEARCH STUDIO ENGINE ---
  const SearchStudioEngine = {
    isInitialized: false,
    isDenseMode: true,
    activeCategory: 'all',
    activeRevelation: 'all',
    activeTarjuma: 'both',
    translationLayout: 'grid',
    cardTabState: new Map(),
    worker: null,
    workerReady: false,
    currentRequestId: 0,
    transliterationDebounceTimer: null,
    transliterationCache: new Map(),
    debounceTimer: null,
    lastQuery: '',
    tafsirCache: new Map(),

    init() {
      if (this.isInitialized) return;
      try {
        const input = document.getElementById('search-studio-input');
        const clearBtn = document.getElementById('search-studio-clear');
        const askAiBtn = document.getElementById('search-studio-ask-ai-btn');
        const settingsBtn = document.getElementById('search-studio-settings-btn');

        if (!input) return;

        // Debounced Live Search (15ms for near-instant offline typing response)
        input.addEventListener('input', (e) => {
          const val = e.target.value;
          if (clearBtn) {
            clearBtn.style.display = val.trim() ? 'flex' : 'none';
          }
          this.updateTransliterationBar(val);
          clearTimeout(this.debounceTimer);
          this.debounceTimer = setTimeout(() => {
            this.executeSearch(val);
          }, 140);
        });

        // Keyboard Shortcuts on Input
        input.addEventListener('keydown', (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.triggerAISynthesis();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            this.clearSearch();
          }
        });

        // Clear Button
        if (clearBtn) {
          clearBtn.addEventListener('click', () => {
            StudioSound.playClick();
            this.clearSearch();
          });
        }

        // Ask AI Button
        if (askAiBtn) {
          askAiBtn.addEventListener('click', () => {
            this.triggerAISynthesis();
          });
        }

        // Initialize Background Search Worker (Hybrid Architecture)
        this.initSearchWorker();

        // Density Switcher Setup
        const densityBtn = document.getElementById('search-density-toggle');
        const resultsEl = document.getElementById('search-studio-results');
        try {
          const savedDensity = localStorage.getItem('quran_search_density');
          if (savedDensity === 'relaxed') {
            this.isDenseMode = false;
            if (resultsEl) resultsEl.classList.remove('search-dense-mode');
            if (densityBtn) {
              densityBtn.classList.remove('active');
              const icon = document.getElementById('density-icon');
              const text = document.getElementById('density-text');
              if (icon) icon.textContent = '📖';
              if (text) text.textContent = 'Relaxed';
            }
          } else {
            this.isDenseMode = true;
            if (resultsEl) resultsEl.classList.add('search-dense-mode');
            if (densityBtn) {
              densityBtn.classList.add('active');
              const icon = document.getElementById('density-icon');
              const text = document.getElementById('density-text');
              if (icon) icon.textContent = '🗜️';
              if (text) text.textContent = 'Dense';
            }
          }
        } catch (e) {}

        if (densityBtn) {
          densityBtn.addEventListener('click', () => {
            this.toggleDensity();
          });
        }

        // Keyboard Shortcut 'D' for Density Toggle
        if (typeof document.addEventListener === 'function') {
          document.addEventListener('keydown', (e) => {
            if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey) {
              const tag = document.activeElement ? document.activeElement.tagName : '';
              if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
                e.preventDefault();
                this.toggleDensity();
              }
            }
          });
        }

        // Category Filter Chips
        const catChips = document.querySelectorAll('#search-category-filters button');
        catChips.forEach((chip) => {
          chip.addEventListener('click', () => {
            StudioSound.playClick();
            catChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            this.activeCategory = chip.dataset.cat || 'all';
            const curVal = input.value;
            this.executeSearch(curVal);
          });
        });

        // Revelation Filter Chips (All, Makki, Madani)
        const revChips = document.querySelectorAll('#search-revelation-filters button');
        revChips.forEach((chip) => {
          chip.addEventListener('click', () => {
            StudioSound.playClick();
            revChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            this.activeRevelation = chip.dataset.rev || 'all';
            const curVal = input.value;
            this.executeSearch(curVal);
          });
        });

        // Dual-Tarjuma Filter Chips (Both, Kanzul Iman, Kanzul Irfan)
        const tarjumaChips = document.querySelectorAll('.search-tarjuma-chip');
        tarjumaChips.forEach((chip) => {
          chip.addEventListener('click', () => {
            StudioSound.playClick();
            tarjumaChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            this.activeTarjuma = chip.dataset.tarjuma || 'both';
            const curVal = input ? input.value : '';
            if (curVal && curVal.trim()) {
              this.executeSearch(curVal);
            } else {
              this.renderCelebratedLanding();
            }
          });
        });

        // 3-Mode Layout View Selector (Split Grid, Compact Stack, Tabbed)
        const layoutChips = document.querySelectorAll('.search-layout-chip');
        layoutChips.forEach((chip) => {
          chip.addEventListener('click', () => {
            StudioSound.playClick();
            layoutChips.forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            this.translationLayout = chip.dataset.layout || 'grid';
            try { localStorage.setItem('quran_search_layout', this.translationLayout); } catch(e) {}
            const curVal = input ? input.value : '';
            if (curVal && curVal.trim()) {
              this.executeSearch(curVal);
            } else {
              this.renderCelebratedLanding();
            }
          });
        });
        try {
          const savedLayout = localStorage.getItem('quran_search_layout');
          if (savedLayout && ['grid', 'stack', 'tabbed'].includes(savedLayout)) {
            this.translationLayout = savedLayout;
            layoutChips.forEach((c) => {
              if (c.dataset.layout === savedLayout) c.classList.add('active');
              else c.classList.remove('active');
            });
          }
        } catch(e) {}

        // Initial landing display: Celebrated Ayat & Thematic Topics
        this.renderCelebratedLanding();
        this.isInitialized = true;
      } catch (err) {
        console.error('[SearchStudioEngine] Init error:', err);
      }
    },

    initSearchWorker() {
      if (typeof Worker !== 'undefined' && typeof location !== 'undefined' && location.protocol !== 'file:') {
        try {
          this.worker = new Worker('js/search-worker.js');
          this.worker.onmessage = (e) => {
            const data = e.data || {};
            if (data.type === 'READY') {
              this.workerReady = true;
            } else if (data.type === 'SEARCH_RESULTS') {
              if (data.requestId === this.currentRequestId) {
                this.handleSearchResults(data.matches, data.query, data.elapsed);
              }
            }
          };
          this.worker.onerror = (err) => {
            console.warn('[SearchStudio] Background worker error, falling back to in-memory engine:', err);
            this.worker = null;
            this.workerReady = false;
          };
          this.worker.postMessage({ type: 'INIT' });
        } catch (err) {
          console.warn('[SearchStudio] Worker creation failed, using in-memory engine:', err);
          this.worker = null;
          this.workerReady = false;
        }
      }
    },

    setSearchingVisual(isSearching) {
      const wrap = document.querySelector('.search-studio-input-wrap');
      if (wrap) {
        if (isSearching) wrap.classList.add('is-searching');
        else wrap.classList.remove('is-searching');
      }
    },

    onActivated() {
      const input = document.getElementById('search-studio-input');
      if (input) {
        setTimeout(() => {
          input.focus({ preventScroll: true });
          input.select();
        }, 60);
      }
      if (!this.lastQuery) {
        this.renderCelebratedLanding();
      }
    },

    toggleDensity() {
      this.isDenseMode = !this.isDenseMode;
      const resultsEl = document.getElementById('search-studio-results');
      const densityBtn = document.getElementById('search-density-toggle');
      const icon = document.getElementById('density-icon');
      const text = document.getElementById('density-text');

      if (this.isDenseMode) {
        if (resultsEl) resultsEl.classList.add('search-dense-mode');
        if (densityBtn) densityBtn.classList.add('active');
        if (icon) icon.textContent = '🗜️';
        if (text) text.textContent = 'Dense';
        try { localStorage.setItem('quran_search_density', 'dense'); } catch(e) {}
      } else {
        if (resultsEl) resultsEl.classList.remove('search-dense-mode');
        if (densityBtn) densityBtn.classList.remove('active');
        if (icon) icon.textContent = '📖';
        if (text) text.textContent = 'Relaxed';
        try { localStorage.setItem('quran_search_density', 'relaxed'); } catch(e) {}
      }
      StudioSound.playClick();
    },

    updateTransliterationBar(rawVal) {
      const q = (rawVal || '').trim();
      clearTimeout(this.transliterationDebounceTimer);

      if (!q) {
        const bar = document.getElementById('search-studio-transliteration-bar');
        if (bar) {
          bar.style.display = 'none';
          bar.innerHTML = '';
        }
        return;
      }

      // Check cache first for 0ms instantaneous keystroke rendering
      if (this.transliterationCache.has(q)) {
        this.renderTransliterationPills(this.transliterationCache.get(q));
        return;
      }

      // 50ms micro-debounce prevents repetitive skeleton calculations during fast typing
      this.transliterationDebounceTimer = setTimeout(() => {
        const translator = window.RomanUrduTranslator;
        if (!translator || typeof translator.getSmartPills !== 'function') return;
        const data = translator.getSmartPills(q);
        if (this.transliterationCache.size > 200) this.transliterationCache.clear();
        this.transliterationCache.set(q, data);
        this.renderTransliterationPills(data);
      }, 50);
    },

    renderTransliterationPills(data) {
      const bar = document.getElementById('search-studio-transliteration-bar');
      if (!bar) return;

      if (!data || !data.pills || data.pills.length === 0) {
        bar.style.display = 'none';
        bar.innerHTML = '';
        return;
      }

      bar.style.display = 'flex';
      let html = '';

      for (const pill of data.pills) {
        if (pill.type === 'lang') {
          html += `<span class="trans-lang-tag">${this.escapeHtml(pill.label)}</span>`;
        } else if (pill.type === 'urdu') {
          html += `<button type="button" class="trans-chip-urdu" dir="auto" data-val="${this.escapeHtml(pill.value)}" title="1-Tap Search Urdu"><bdi dir="auto">${this.escapeHtml(pill.label)}</bdi></button>`;
        } else if (pill.type === 'english') {
          html += `<button type="button" class="trans-chip-en" dir="auto" data-val="${this.escapeHtml(pill.value)}" title="1-Tap Search English"><bdi dir="auto">${this.escapeHtml(pill.label)}</bdi></button>`;
        } else if (pill.type === 'arabic') {
          html += `<button type="button" class="trans-chip-ar" dir="auto" data-val="${this.escapeHtml(pill.value)}" title="1-Tap Search Arabic"><bdi dir="auto">${this.escapeHtml(pill.label)}</bdi></button>`;
        } else if (pill.type === 'roman') {
          html += `<button type="button" class="trans-chip-en" dir="auto" data-val="${this.escapeHtml(pill.value)}" title="1-Tap Search Roman"><bdi dir="auto">${this.escapeHtml(pill.label)}</bdi></button>`;
        }
      }

      if (Array.isArray(data.variants)) {
        for (const v of data.variants.slice(0, 3)) {
          if (v && v !== data.urduScript && v !== data.arabicTerm) {
            html += `<button type="button" class="trans-chip-variant" dir="auto" data-val="${this.escapeHtml(v)}" title="Filter variant"><bdi dir="auto">${this.escapeHtml(v)}</bdi></button>`;
          }
        }
      }

      bar.innerHTML = html;

      const buttons = bar.querySelectorAll('button');
      buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const targetVal = btn.getAttribute('data-val');
          if (targetVal) {
            StudioSound.playClick();
            const input = document.getElementById('search-studio-input');
            const clearBtn = document.getElementById('search-studio-clear');
            if (input) {
              input.value = targetVal.trim() + ' ';
              if (clearBtn) clearBtn.style.display = 'flex';
              input.focus();
              if (typeof input.setSelectionRange === 'function') {
                const len = input.value.length;
                input.setSelectionRange(len, len);
              }
            }
            this.updateTransliterationBar(input ? input.value : targetVal);
            this.executeSearch(targetVal);
          }
        });
      });
    },

    getSurahMeta(surahId) {
      let s = null;
      if (window.CorpusEngine && window.CorpusEngine.surahsTelemetry) {
        s = window.CorpusEngine.surahsTelemetry.find((x) => x.id === surahId);
      }
      if (!s && window.QURAN_CORE_DATA && window.QURAN_CORE_DATA.surahsTelemetry) {
        s = window.QURAN_CORE_DATA.surahsTelemetry.find((x) => x.id === surahId);
      }
      if (!s && window.QURAN_BOOT_META && window.QURAN_BOOT_META.surahsTelemetry) {
        s = window.QURAN_BOOT_META.surahsTelemetry.find((x) => x.id === surahId);
      }
      if (s) {
        const pl = s.place || '';
        const normType = s.type ? String(s.type).toLowerCase() : (pl.includes('مدن') || pl.toLowerCase().includes('madani') ? 'madani' : 'makki');
        return { ...s, type: normType };
      }
      return { id: surahId, name_roman: `Surah ${surahId}`, name_ar: '', type: 'makki' };
    },

    executeSearch(rawQuery) {
      const resultsContainer = document.getElementById('search-studio-results');
      const aiContainer = document.getElementById('search-studio-ai-container');
      if (!resultsContainer) return;

      const q = (rawQuery || '').trim();
      this.lastQuery = q;

      // When query is empty, restore celebrated welcome view
      if (!q) {
        if (this.activeCategory === 'duas' && window.QURAN_DUAS_DATA && window.QURAN_DUAS_DATA.duas) {
          const matches = window.QURAN_DUAS_DATA.duas.map(d => ({
            category: 'verse',
            surahId: d.surah_id,
            ayahNum: d.ayah_start,
            title: `${d.surah_name_roman} ${d.ayah_coordinate}`,
            subtitle: d.english,
            arabic: d.arabic,
            arabicClean: d.arabic,
            urdu: d.urdu_kanzul_iman,
            urKanzulIman: d.urdu_kanzul_iman,
            urKanzulIrfan: d.urdu_kanzul_irfan,
            isDua: true,
            duaObj: d,
            isExactTarjumaMatch: true
          }));
          this.setSearchingVisual(false);
          if (aiContainer) aiContainer.style.display = 'none';
          this.handleSearchResults(matches, 'Quranic Duas', 1);
          return;
        }
        this.setSearchingVisual(false);
        if (aiContainer) aiContainer.style.display = 'none';
        this.renderCelebratedLanding();
        return;
      }

      this.setSearchingVisual(true);
      const reqId = ++this.currentRequestId;

      if (this.worker && this.workerReady) {
        // Offload to background worker thread (Zero Main-Thread Freezing)
        this.worker.postMessage({
          type: 'SEARCH',
          query: q,
          category: this.activeCategory,
          limit: 80,
          requestId: reqId
        });
      } else {
        // Ultra-Fast In-Memory Engine Fallback (< 15ms with pre-normalized documents)
        const t0 = performance.now();
        let matches = [];
        if (window.QuranAISearchEngine && typeof window.QuranAISearchEngine.search === 'function') {
          matches = window.QuranAISearchEngine.search(q, this.activeCategory, 80);
        } else if ((window.QURAN_AYAT_SEARCH_DATA || window.QURAN_AYAT_SEARCH_BUNDLE) && Array.isArray(window.QURAN_AYAT_SEARCH_DATA || window.QURAN_AYAT_SEARCH_BUNDLE)) {
          const searchBundle = window.QURAN_AYAT_SEARCH_DATA || window.QURAN_AYAT_SEARCH_BUNDLE;
          const qLower = q.toLowerCase();
          for (const v of searchBundle) {
            const sId = v[0];
            const aNum = v[1];
            const sNameRoman = v[2];
            const sNameAr = v[3];
            const arVocalized = v[4] || '';
            const enTrans = v[5] || '';
            const urTrans = v[6] || '';
            const arClean = v[7] || arVocalized;
            if (
              (enTrans && enTrans.toLowerCase().includes(qLower)) ||
              (urTrans && urTrans.includes(q)) ||
              (arClean && arClean.includes(q))
            ) {
              matches.push({
                category: 'verse',
                surahId: sId,
                ayahNum: aNum,
                title: `${sNameRoman} ${sId}:${aNum}`,
                subtitle: enTrans,
                arabic: arVocalized,
                arabicClean: arClean,
                urdu: urTrans,
                urKanzulIman: urTrans,
                urKanzulIrfan: v[8] || '',
                action: () => {
                  if (window.CorpusEngine) window.CorpusEngine.jumpToAyah(sId, aNum);
                }
              });
              if (matches.length >= 80) break;
            }
          }
        }
        const elapsed = Math.round(performance.now() - t0);
        this.handleSearchResults(matches, q, elapsed);
      }
    },

    handleSearchResults(rawMatches, q, elapsed) {
      this.setSearchingVisual(false);
      let matches = rawMatches || [];

      // Filter by Duas Category if active
      if (this.activeCategory === 'duas') {
        const duaCoords = new Set(
          (window.QURAN_DUAS_DATA && window.QURAN_DUAS_DATA.duas)
            ? window.QURAN_DUAS_DATA.duas.map(d => `${d.surah_id}:${d.ayah_start}`)
            : []
        );
        matches = matches.filter(m => duaCoords.has(`${m.surahId}:${m.ayahNum}`) || m.isDua);
      }

      // Filter by Revelation Type (Makki / Madani)
      if (this.activeRevelation !== 'all') {
        matches = matches.filter((m) => {
          if (!m.surahId) return true;
          const meta = this.getSurahMeta(m.surahId);
          return meta.type && meta.type.toLowerCase() === this.activeRevelation.toLowerCase();
        });
      }

      // Update metrics badge
      const counterBadge = document.getElementById('search-studio-counter');
      if (counterBadge) {
        const countStr = matches.length.toLocaleString();
        counterBadge.innerHTML = `Found <strong>${countStr}</strong> matching ${
          matches.length === 1 ? 'record' : 'records'
        } for "<strong>${this.escapeHtml(q)}</strong>" in <strong>${elapsed}ms</strong>`;
      }

      // Render Results with cross-fade
      this.renderResults(matches, q);
    },

    renderCelebratedLanding() {
      const resultsContainer = document.getElementById('search-studio-results');
      const counterBadge = document.getElementById('search-studio-counter');
      if (!resultsContainer) return;

      if (counterBadge) {
        counterBadge.innerHTML = `Ready • <strong>6,236</strong> Canonical Ayat & <strong>114</strong> Surahs Indexed`;
      }

      let html = `
        <div class="search-studio-welcome">
          <div class="search-welcome-head">
            <span class="search-welcome-title">Quick Topics</span>
            <span class="search-welcome-hint">Tap any topic or type an English, Urdu, or Arabic word above</span>
          </div>
          <div class="search-quick-topics-grid">
            ${CELEBRATED_TOPICS.map(
              (top) => `
              <button class="search-topic-chip" onclick="window.SearchStudioEngine.applyTopicQuery('${top.query}')">
                <span>${top.title}</span>
                <span class="search-topic-ar">${top.ar}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div class="search-section-label">
          <span>📖 Celebrated Scriptural Verses</span>
        </div>
      `;

      html += CELEBRATED_VERSES.map((v) => this.buildAyahCardHtml(v, '')).join('');
      resultsContainer.innerHTML = html;
      this.bindCardActions(resultsContainer);
    },

    applyTopicQuery(query) {
      StudioSound.playClick();
      const input = document.getElementById('search-studio-input');
      const clearBtn = document.getElementById('search-studio-clear');
      if (input) {
        input.value = query;
        if (clearBtn) clearBtn.style.display = 'flex';
        input.focus();
      }
      this.updateTransliterationBar(query);
      this.executeSearch(query);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    },

    renderResults(matches, query) {
      const container = document.getElementById('search-studio-results');
      if (!container) return;

      if (matches.length === 0) {
        if (this.searchObserver) this.searchObserver.disconnect();
        container.innerHTML = `
          <div class="search-studio-welcome" style="text-align: center; padding: 48px 24px;">
            <div style="font-size: 2.5rem; margin-bottom: 12px;">🔍</div>
            <div style="font-size: 1.3rem; font-weight: 700; color: #f8fafc; margin-bottom: 8px;">No Direct Matches Found</div>
            <div style="color: #94a3b8; max-width: 540px; margin: 0 auto 20px auto; line-height: 1.6;">
              We couldn't find matches for "<strong>${this.escapeHtml(query)}</strong>" in the selected category.
              Try adjusting your search terms, checking English/Urdu spelling, or asking our AI Scholar.
            </div>
            <button class="search-studio-ask-btn" style="margin: 0 auto;" onclick="window.SearchStudioEngine.triggerAISynthesis()">
              <span class="ai-sparkle">✨</span> Synthesize Answer with Gemini AI
            </button>
          </div>
        `;
        return;
      }

      this.currentSearchMatches = matches;
      this.currentSearchQuery = query;
      this.searchRenderedCount = 0;
      this.currentExactCount = matches.filter(m => m.isExactTarjumaMatch || m.score >= 350).length;
      this.hasEmittedSimilarHeader = false;

      this.renderNextSearchChunk();
      this.bindCardActions(container);
    },

    renderNextSearchChunk() {
      const container = document.getElementById('search-studio-results');
      if (!container || !this.currentSearchMatches) return;

      const matches = this.currentSearchMatches;
      const query = this.currentSearchQuery;
      const startIndex = this.searchRenderedCount || 0;
      const CHUNK_SIZE = 20;
      const slice = matches.slice(startIndex, startIndex + CHUNK_SIZE);
      if (slice.length === 0) return;

      let chunkHtml = '';

      // Emit Tier 1 Header at very beginning if exact Tarjuma matches exist
      if (startIndex === 0 && this.currentExactCount > 0) {
        chunkHtml += `
          <div class="search-results-tier-header best-match">
            <div class="search-tier-title-left">
              <span>🎯 Best Match / Exact Tarjuma</span>
              <span class="search-tier-count">(${this.currentExactCount} ${this.currentExactCount === 1 ? 'Verse' : 'Verses'})</span>
            </div>
            <div class="search-tier-title-ur">Exact Tarjuma Match</div>
          </div>
        `;
      }

      slice.forEach((m, i) => {
        const idx = startIndex + i;
        const isExact = !!(m.isExactTarjumaMatch || m.score >= 350);

        // Emit Tier 2 Header right before the first non-exact match
        if (!isExact && this.currentExactCount > 0 && !this.hasEmittedSimilarHeader) {
          const similarCount = matches.length - this.currentExactCount;
          chunkHtml += `
            <div class="search-results-tier-header similar-verses">
              <div class="search-tier-title-left">
                <span>💡 Related & Similar Verses</span>
                <span class="search-tier-count">(${similarCount} ${similarCount === 1 ? 'Verse' : 'Verses'})</span>
              </div>
              <div class="search-tier-title-ur">متعلقہ و مشابہ آیات</div>
            </div>
          `;
          this.hasEmittedSimilarHeader = true;
        }

        if (m.surahId && m.ayahNum) {
          const meta = this.getSurahMeta(m.surahId);
          const verseObj = {
            surahId: m.surahId,
            ayahNum: m.ayahNum,
            surahRoman: meta.name_roman || `Surah ${m.surahId}`,
            surahAr: meta.name_ar || '',
            rev: meta.type || 'makki',
            arabic: m.arabic || '',
            english: m.subtitle || m.english || '',
            urdu: m.urdu || '',
            urKanzulIman: m.urKanzulIman || m.urdu || '',
            urKanzulIrfan: m.urKanzulIrfan || '',
            isExactMatch: isExact
          };
          chunkHtml += this.buildAyahCardHtml(verseObj, query, idx + 1, isExact);
        } else {
          chunkHtml += this.buildGenericCardHtml(m, query, idx + 1);
        }
      });

      if (startIndex === 0) {
        chunkHtml += `<div id="search-scroll-sentinel" class="scroll-sentinel" style="height: 40px; width: 100%;"></div>`;
        container.innerHTML = chunkHtml;
        this.setupSearchSentinelObserver();
      } else {
        const sentinel = document.getElementById('search-scroll-sentinel');
        if (sentinel) {
          sentinel.insertAdjacentHTML('beforebegin', chunkHtml);
        } else {
          container.insertAdjacentHTML('beforeend', chunkHtml);
        }
      }

      this.searchRenderedCount = startIndex + slice.length;
      if (this.searchRenderedCount >= matches.length) {
        if (this.searchObserver) this.searchObserver.disconnect();
        const sentinel = document.getElementById('search-scroll-sentinel');
        if (sentinel) sentinel.style.display = 'none';
      }
    },

    setupSearchSentinelObserver() {
      if (this.searchObserver) this.searchObserver.disconnect();
      const sentinel = document.getElementById('search-scroll-sentinel');
      if (!sentinel || typeof IntersectionObserver === 'undefined') return;

      this.searchObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.renderNextSearchChunk();
          }
        });
      }, { rootMargin: '300px' });

      this.searchObserver.observe(sentinel);
    },

    getAyahTranslations(surahId, ayahNum) {
      if (!this._ayahLookupMap) {
        this._ayahLookupMap = new Map();
        const bundle = window.QURAN_AYAT_SEARCH_DATA || window.QURAN_AYAT_SEARCH_BUNDLE;
        if (Array.isArray(bundle)) {
          for (let i = 0; i < bundle.length; i++) {
            const row = bundle[i];
            this._ayahLookupMap.set(`${row[0]}:${row[1]}`, {
              iman: row[6] || '',
              irfan: row[8] || '',
              english: row[5] || '',
              arabic: row[4] || ''
            });
          }
        }
      }
      return this._ayahLookupMap.get(`${surahId}:${ayahNum}`) || null;
    },

    buildAyahCardHtml(v, query, rankNum, isExactMatch) {
      // Auto-resolve dual translations from 6,236 Ayat bundle if missing
      if (v.surahId && v.ayahNum) {
        const trans = this.getAyahTranslations(v.surahId, v.ayahNum);
        if (trans) {
          if (!v.urKanzulIman && trans.iman) v.urKanzulIman = trans.iman;
          if (!v.urKanzulIrfan && trans.irfan) v.urKanzulIrfan = trans.irfan;
          if (!v.urdu) v.urdu = v.urKanzulIman || trans.iman;
        }
      }

      // Preserve authentic vocalized Arabic text without regex disruption if searching in Urdu/English
      const isArabicQuery = /[؀-ۿ]/.test(query) && !/[ٹڈڑںےھچپگژ]/.test(query);
      const isUrduQuery = /[؀-ۿ]/.test(query);
      const rawAr = isArabicQuery ? this.highlightText(v.arabic, query) : (v.arabic || '');
      const highlightedAr = window.WaqfEngine ? window.WaqfEngine.formatArabicWithStopSigns(rawAr, v.ayahNum) : rawAr;
      const highlightedEn = this.highlightText(v.english, query);
      const highlightedUr = this.highlightText(v.urdu, query);
      const revBadge =
        v.rev.toLowerCase() === 'madani'
          ? `<span class="search-rev-badge madani">Madani</span>`
          : `<span class="search-rev-badge makki">Makki</span>`;
      const bestMatchBadge = isExactMatch ? `<span class="search-best-match-badge">Best Match</span>` : '';
      let duaBadge = '';
      if (window.QURAN_DUAS_DATA && window.QURAN_DUAS_DATA.duas) {
        const matchingDua = window.QURAN_DUAS_DATA.duas.find(d => d.surah_id === v.surahId && (d.ayah_start === v.ayahNum || (d.ayah_start <= v.ayahNum && d.ayah_end >= v.ayahNum)));
        if (matchingDua) {
          duaBadge = `<span class="search-dua-badge" title="${this.escapeAttr(matchingDua.title_ur)} • ${this.escapeAttr(matchingDua.when_to_use_ur)}" onclick="if(window.DuasEngine){const b=document.querySelector('[data-tab=\'duas\']');if(b)b.click();window.DuasEngine.setSearchQuery('${v.surahId}:${v.ayahNum}');}else{window.open('duas.html?dua=${matchingDua.serial}');}">قرآنی دعا: ${this.escapeHtml(matchingDua.title_ur)}</span>`;
        }
      }

      const primaryMetaBadge = duaBadge || bestMatchBadge || revBadge;

      return `
        <article class="search-ayah-card ${isExactMatch ? 'exact-match' : ''}" id="search-card-${v.surahId}-${v.ayahNum}">
          <div class="search-ayah-card-header">
            <div class="search-ayah-meta-left">
              <span class="search-ayah-coord-badge" title="Surah ${v.surahRoman}, Ayah ${v.ayahNum}">${v.surahId}:${v.ayahNum}</span>
              <span class="search-surah-title-badge">${v.surahRoman}</span>
              ${primaryMetaBadge}
              ${rankNum ? `<span class="search-ayah-rank-badge">#${rankNum}</span>` : ''}
            </div>

            <div class="search-ayah-meta-right card-icon-rail">
              <button type="button" class="card-icon-btn play-ayah-audio-btn" data-surah="${v.surahId}" data-ayah="${v.ayahNum}" title="Recite Ayah" aria-label="Recite Ayah">
                ${window.AtelierIcons ? window.AtelierIcons.icon('play', 14) : '▶'}
              </button>
              <button type="button" class="card-icon-btn tafsir-btn" data-surah="${v.surahId}" data-ayah="${v.ayahNum}" title="Read Tafsir Sirat-ul-Jinan" aria-label="Toggle Tafsir">
                ${window.AtelierIcons ? window.AtelierIcons.icon('bookTafsir', 14) : '📖'}
              </button>
              <div class="card-overflow-wrap">
                <button type="button" class="card-icon-btn card-overflow-trigger" title="More Verse Actions" aria-label="More verse actions" aria-expanded="false">
                  ${window.AtelierIcons ? window.AtelierIcons.icon('moreDots', 15) : '⋯'}
                </button>
                <div class="card-overflow-menu" role="menu">
                  <button type="button" class="overflow-item analyzer-btn" data-surah="${v.surahId}" data-ayah="${v.ayahNum}">
                    <span>🔍 Open in Reader ↗</span>
                  </button>
                  <button type="button" class="overflow-item open-notebook-btn" data-surah="${v.surahId}" data-ayah="${v.ayahNum}">
                    <span>✍ Add Study Note</span>
                  </button>
                  <button type="button" class="overflow-item copy-btn" data-surah="${v.surahId}" data-ayah="${v.ayahNum}" data-arabic="${this.escapeAttr(v.arabic)}" data-english="${this.escapeAttr(v.english)}" data-urdu="${this.escapeAttr(v.urKanzulIman || v.urdu)}" data-urdu-irfan="${this.escapeAttr(v.urKanzulIrfan || "")}">
                    <span>📋 Copy Verse</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="search-ayah-arabic">${highlightedAr}</div>
          <div class="search-ayah-english">${highlightedEn}</div>
          ${this.buildDualTarjumaHtml(v, query, isUrduQuery)}

          <div class="search-tafsir-drawer" id="search-tafsir-${v.surahId}-${v.ayahNum}" style="display: none;">
            <div class="search-tafsir-header">
              <div class="search-tafsir-title">
                <span>📖 Tafsir Sirat-ul-Jinan</span>
                <span style="font-weight: 400; color: #94a3b8; font-size: 0.85rem;">• Surah ${v.surahRoman} [${v.surahId}:${v.ayahNum}]</span>
              </div>
              <span class="search-tafsir-author">Mufti Muhammad Qasim Qadri</span>
            </div>
            <div class="search-tafsir-body" id="search-tafsir-body-${v.surahId}-${v.ayahNum}">
              <div style="color: #94a3b8; font-style: italic;">Loading scholarly exegesis...</div>
            </div>
          </div>
        </article>
      `;
    },

    switchCardTarjuma(surahId, ayahNum, targetTarjuma) {
      if (!this.cardTabState) this.cardTabState = new Map();
      this.cardTabState.set(`${surahId}:${ayahNum}`, targetTarjuma);
      const wrap = document.getElementById(`tarjuma-wrap-${surahId}-${ayahNum}`);
      if (!wrap) return;
      const imanPane = document.getElementById(`tarjuma-pane-iman-${surahId}-${ayahNum}`);
      const irfanPane = document.getElementById(`tarjuma-pane-irfan-${surahId}-${ayahNum}`);
      const btnIman = wrap.querySelector('.tarjuma-tab-pill.pill-iman');
      const btnIrfan = wrap.querySelector('.tarjuma-tab-pill.pill-irfan');
      if (targetTarjuma === 'iman') {
        if (imanPane) imanPane.style.display = '';
        if (irfanPane) irfanPane.style.display = 'none';
        if (btnIman) btnIman.classList.add('active');
        if (btnIrfan) btnIrfan.classList.remove('active');
      } else {
        if (imanPane) imanPane.style.display = 'none';
        if (irfanPane) irfanPane.style.display = '';
        if (btnIman) btnIman.classList.remove('active');
        if (btnIrfan) btnIrfan.classList.add('active');
      }
      if (typeof StudioSound !== 'undefined' && StudioSound.playClick) {
        StudioSound.playClick();
      }
    },

    buildDualTarjumaHtml(v, query, isUrduQuery) {
      const urIman = v.urKanzulIman || v.urdu || '';
      const urIrfan = v.urKanzulIrfan || '';

      const highlightedIman = isUrduQuery ? this.highlightText(urIman, query) : urIman;
      const highlightedIrfan = isUrduQuery && urIrfan ? this.highlightText(urIrfan, query) : urIrfan;

      const active = this.activeTarjuma || 'both';
      const showIman = active === 'both' || active === 'iman';
      const showIrfan = (active === 'both' || active === 'irfan') && !!urIrfan;
      const layout = this.translationLayout || 'grid';

      let layoutClass = 'layout-grid';
      if (layout === 'stack' || !showIrfan || !showIman) {
        layoutClass = 'layout-stack';
      } else if (layout === 'tabbed') {
        layoutClass = 'layout-tabbed';
      }

      const cardTabKey = `${v.surahId}:${v.ayahNum}`;
      const activeCardTab = (this.cardTabState && this.cardTabState.get(cardTabKey)) || 'iman';

      let html = `<div class="search-dual-tarjuma-wrap ${layoutClass}" id="tarjuma-wrap-${v.surahId}-${v.ayahNum}">`;

      if (layout === 'tabbed' && showIman && showIrfan) {
        // Mode 3: Interactive In-Card Tabbed Switcher
        html += `
          <div class="search-tarjuma-tabs" role="tablist">
            <button type="button" class="tarjuma-tab-pill pill-iman ${activeCardTab === 'iman' ? 'active' : ''}" onclick="window.SearchStudioEngine.switchCardTarjuma(${v.surahId}, ${v.ayahNum}, 'iman')" title="Switch to Kanzul Iman">
              <span class="tarjuma-source-badge iman" title="Kanzul Iman — Imam Ahmad Raza Khan">Kanzul Iman</span>
            </button>
            <button type="button" class="tarjuma-tab-pill pill-irfan ${activeCardTab === 'irfan' ? 'active' : ''}" onclick="window.SearchStudioEngine.switchCardTarjuma(${v.surahId}, ${v.ayahNum}, 'irfan')" title="Switch to Kanzul Irfan">
              <span class="tarjuma-source-badge irfan" title="Kanzul Irfan — Mufti Muhammad Qasim Qadri">Kanzul Irfan</span>
            </button>
          </div>
          <div class="search-ayah-urdu kanzul-iman" id="tarjuma-pane-iman-${v.surahId}-${v.ayahNum}" style="${activeCardTab === 'iman' ? '' : 'display:none;'}">
            <div class="tarjuma-meta-bar" style="display:none;">
              <span class="tarjuma-source-badge iman" title="Kanzul Iman — Imam Ahmad Raza Khan">Kanzul Iman</span>
            </div>
            <div class="tarjuma-text">${highlightedIman}</div>
          </div>
          <div class="search-ayah-urdu kanzul-irfan" id="tarjuma-pane-irfan-${v.surahId}-${v.ayahNum}" style="${activeCardTab === 'irfan' ? '' : 'display:none;'}">
            <div class="tarjuma-meta-bar" style="display:none;">
              <span class="tarjuma-source-badge irfan" title="Kanzul Irfan — Mufti Muhammad Qasim Qadri">Kanzul Irfan</span>
            </div>
            <div class="tarjuma-text">${highlightedIrfan}</div>
          </div>
        `;
      } else {
        // Mode 1 (Split Grid) & Mode 2 (Compact Stack)
        if (showIman && urIman) {
          html += `
            <div class="search-ayah-urdu kanzul-iman" id="tarjuma-pane-iman-${v.surahId}-${v.ayahNum}">
              <div class="tarjuma-meta-bar">
                <span class="tarjuma-source-badge iman" title="Kanzul Iman — Imam Ahmad Raza Khan">Kanzul Iman</span>
              </div>
              <div class="tarjuma-text">${highlightedIman}</div>
            </div>`;
        }
        if (showIrfan && urIrfan) {
          html += `
            <div class="search-ayah-urdu kanzul-irfan" id="tarjuma-pane-irfan-${v.surahId}-${v.ayahNum}">
              <div class="tarjuma-meta-bar">
                <span class="tarjuma-source-badge irfan" title="Kanzul Irfan — Mufti Muhammad Qasim Qadri">Kanzul Irfan</span>
              </div>
              <div class="tarjuma-text">${highlightedIrfan}</div>
            </div>`;
        }
      }

      // Resilient fallback: If nothing rendered but we have Iman translation, show Iman
      if (!html.includes('search-ayah-urdu') && urIman) {
        html += `
          <div class="search-ayah-urdu kanzul-iman">
            <div class="tarjuma-meta-bar">
              <span class="tarjuma-source-badge iman" title="Kanzul Iman — Imam Ahmad Raza Khan">Kanzul Iman</span>
            </div>
            <div class="tarjuma-text">${highlightedIman}</div>
          </div>`;
      }

      html += `</div>`;
      return html;
    },

    buildGenericCardHtml(m, query, rankNum) {
      const highlightedTitle = this.highlightText(m.title, query);
      const highlightedSub = this.highlightText(m.subtitle, query);

      return `
        <article class="search-generic-card" onclick="window.SearchStudioEngine.applyTopicQuery('${this.escapeAttr(m.title)}')">
          <div class="search-generic-header">
            <span class="search-generic-icon">${m.icon || '🏷️'}</span>
            <div class="search-generic-title">${highlightedTitle}</div>
            <span class="search-generic-category">${m.category}</span>
            ${rankNum ? `<span class="search-ayah-rank-badge">#${rankNum}</span>` : ''}
          </div>
          <div class="search-generic-body">
            ${highlightedSub}
          </div>
        </article>
      `;
    },

    bindCardActions(container) {
      if (!container || container._hasSearchDelegation) return;
      container._hasSearchDelegation = true;

      container.addEventListener('click', (e) => {
        // 0. Card Overflow Menu Toggle
        const overflowTrigger = e.target.closest('.card-overflow-trigger');
        if (overflowTrigger) {
          e.stopPropagation();
          const wrap = overflowTrigger.closest('.card-overflow-wrap');
          const menu = wrap ? wrap.querySelector('.card-overflow-menu') : null;
          if (menu) {
            const willOpen = !menu.classList.contains('open');
            document.querySelectorAll('.card-overflow-menu.open').forEach((m) => {
              m.classList.remove('open');
              const trig = m.parentElement?.querySelector('.card-overflow-trigger');
              if (trig) trig.setAttribute('aria-expanded', 'false');
            });
            menu.classList.toggle('open', willOpen);
            overflowTrigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          }
          return;
        }

        const clickedOverflowItem = e.target.closest('.card-overflow-menu .overflow-item');
        if (clickedOverflowItem) {
          const openMenu = clickedOverflowItem.closest('.card-overflow-menu');
          if (openMenu) openMenu.classList.remove('open');
        }

        // 0b. Recite Audio Button
        const audioBtn = e.target.closest('.play-ayah-audio-btn');
        if (audioBtn) {
          if (window.AudioSFX) window.AudioSFX.playClick();
          const sId = parseInt(audioBtn.dataset.surah, 10);
          const aNum = parseInt(audioBtn.dataset.ayah, 10);
          if (window.AudioTartilCompanion && typeof window.AudioTartilCompanion.play === 'function') {
            window.AudioTartilCompanion.play(sId, aNum);
          } else {
            this.jumpToAnalyzer(sId, aNum);
          }
          return;
        }

        // 0c. Add Study Note Button
        const noteBtn = e.target.closest('.open-notebook-btn');
        if (noteBtn) {
          StudioSound.playClick();
          const sId = parseInt(noteBtn.dataset.surah, 10);
          const aNum = parseInt(noteBtn.dataset.ayah, 10);
          if (window.NotebookEngine) {
            if (typeof window.NotebookEngine.openForAyah === 'function') {
              window.NotebookEngine.openForAyah(sId, aNum);
            } else if (typeof window.NotebookEngine.openAyahNoteCreator === 'function') {
              window.NotebookEngine.openAyahNoteCreator(sId, aNum);
            }
          }
          return;
        }

        // 1. Tafsir Buttons
        const tafsirBtn = e.target.closest('.tafsir-btn');
        if (tafsirBtn) {
          StudioSound.playClick();
          const sId = parseInt(tafsirBtn.dataset.surah, 10);
          const aNum = parseInt(tafsirBtn.dataset.ayah, 10);
          this.toggleTafsir(sId, aNum, tafsirBtn);
          return;
        }

        // 2. Open in Analyzer Buttons
        const analyzerBtn = e.target.closest('.analyzer-btn');
        if (analyzerBtn) {
          StudioSound.playTab();
          const sId = parseInt(analyzerBtn.dataset.surah, 10);
          const aNum = parseInt(analyzerBtn.dataset.ayah, 10);
          this.jumpToAnalyzer(sId, aNum);
          return;
        }

        // 3. Copy Verse Buttons
        const copyBtn = e.target.closest('.copy-btn');
        if (copyBtn) {
          StudioSound.playClick();
          const sId = copyBtn.dataset.surah;
          const aNum = copyBtn.dataset.ayah;
          let ar = copyBtn.dataset.arabic || '';
          if (window.WaqfEngine) {
            ar = window.WaqfEngine.appendPlainTextStopSign(ar, aNum);
          }
          const en = copyBtn.dataset.english || '';
          const ur = copyBtn.dataset.urdu || '';
          const urIrfan = copyBtn.dataset.urduIrfan || '';
          const copyText = `Surah ${sId}:${aNum}\n\n${ar}\n\nEnglish: ${en}\n\nUrdu (Kanzul Iman): ${ur}\nUrdu (Kanzul Irfan): ${urIrfan}\n\n(Quran Deep Analyzer)`;
          navigator.clipboard.writeText(copyText).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<span>✓ Copied!</span>';
            setTimeout(() => {
              copyBtn.innerHTML = originalText;
            }, 2000);
          });
          return;
        }
      });
    },

    async toggleTafsir(surahId, ayahNum, btn) {
      const drawer = document.getElementById(`search-tafsir-${surahId}-${ayahNum}`);
      const body = document.getElementById(`search-tafsir-body-${surahId}-${ayahNum}`);
      if (!drawer || !body) return;

      const isVisible = drawer.style.display !== 'none';
      if (isVisible) {
        drawer.style.display = 'none';
        btn.classList.remove('active');
        btn.title = 'Read Tafsir Sirat-ul-Jinan';
        btn.setAttribute('aria-expanded', 'false');
        return;
      }

      drawer.style.display = 'block';
      btn.classList.add('active');
      btn.title = 'Close Tafsir';
      btn.setAttribute('aria-expanded', 'true');

      const cacheKey = `${surahId}:${ayahNum}`;
      if (this.tafsirCache.has(cacheKey)) {
        body.innerHTML = this.tafsirCache.get(cacheKey);
        return;
      }

      body.innerHTML = `<div style="color: #94a3b8; font-style: italic;">Fetching Sirat-ul-Jinan commentary...</div>`;

      try {
        const tafsirText = await this.fetchAyahTafsir(surahId, ayahNum);
        const cleaned = this.cleanTafsirHtml(tafsirText);
        this.tafsirCache.set(cacheKey, cleaned);
        body.innerHTML = cleaned;
      } catch (err) {
        body.innerHTML = `<div style="color: #fca5a5;">Unable to load commentary for this verse: ${this.escapeHtml(
          err.message || String(err)
        )}</div>`;
      }
    },

    async fetchAyahTafsir(surahId, ayahNum) {
      const extractTafsir = (sObj) => {
        if (!sObj) return '';
        const list = sObj.ayat || sObj.ayahs || [];
        const a = list.find((x) => x.number === ayahNum || x.ayatNumber === ayahNum);
        return (a && a.tafseer_sirat_ul_jinan) ? a.tafseer_sirat_ul_jinan : '';
      };

      // 1. Check if already loaded in memory
      if (window.QURAN_SURAHS && window.QURAN_SURAHS[surahId]) {
        const txt = extractTafsir(window.QURAN_SURAHS[surahId]);
        if (txt) return txt;
      }

      const sPad = String(surahId).padStart(3, '0');

      // 2. HTTP Fetch if online
      if (window.location.protocol.startsWith('http')) {
        try {
          const res = await fetch(`data/surahs/${sPad}.json`);
          if (res.ok) {
            const data = await res.json();
            window.QURAN_SURAHS = window.QURAN_SURAHS || {};
            window.QURAN_SURAHS[surahId] = data;
            const txt = extractTafsir(data);
            if (txt) return txt;
          }
        } catch (e) {}
      }

      // 3. Dynamic Script Loading for Zero-CORS offline file:// support
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `data/surahs_js/${sPad}.js`;
        script.onload = () => {
          const loaded =
            (window.QURAN_SURAHS && window.QURAN_SURAHS[surahId]) ||
            window[`SURAH_${sPad}_DATA`] ||
            window[`SURAH_${surahId}_DATA`];
          if (loaded) {
            window.QURAN_SURAHS = window.QURAN_SURAHS || {};
            window.QURAN_SURAHS[surahId] = loaded;
            const txt = extractTafsir(loaded);
            if (txt) {
              resolve(txt);
            } else {
              resolve('No specific exegesis entry recorded for this Ayah in Sirat-ul-Jinan.');
            }
          } else {
            reject(new Error(`Failed to load Surah ${surahId} dataset.`));
          }
        };
        script.onerror = () => reject(new Error(`Could not load dataset script for Surah ${surahId}`));
        document.head.appendChild(script);
      });
    },

    cleanTafsirHtml(text) {
      if (!text || typeof text !== 'string') {
        return '<p style="color: #94a3b8; font-style: italic;">No detailed Tafsir commentary available for this verse.</p>';
      }
      return text
        .replace(/\/\*\s*Style Definitions\s*\*\/[\s\S]*?\{[\s\S]*?\}/g, '')
        .replace(/(?:table|p|span|div|a|li)\.Mso\w*\s*\{[^}]*\}/g, '')
        .replace(/@page\s*\{[^}]*\}/g, '')
        .replace(/style="[^"]*"/gi, '')
        .replace(/class="[^"]*"/gi, '')
        .replace(/<span\s*>\s*<\/span>/gi, '')
        .replace(/<p\s*>\s*(&nbsp;|\s)*<\/p>/gi, '')
        .trim();
    },

    jumpToAnalyzer(surahId, ayahNum) {
      if (window.NavigationHistory) {
        const queryLabel = this.lastQuery ? `Search ("${this.lastQuery}")` : 'Live Search Studio';
        window.NavigationHistory.pushReturnContext({
          originTab: 'search',
          originScrollY: window.scrollY,
          label: queryLabel
        });
      }
      if (window.CorpusEngine && typeof window.CorpusEngine.jumpToAyah === 'function') {
        window.CorpusEngine.jumpToAyah(surahId, ayahNum);
      } else if (window.switchAppTab) {
        window.switchAppTab('ayahs');
      }
    },

    triggerAISynthesis() {
      const input = document.getElementById('search-studio-input');
      const container = document.getElementById('search-studio-ai-container');
      if (!input || !container) return;

      const q = input.value.trim();
      if (!q) {
        input.focus();
        return;
      }

      container.style.display = 'block';
      if (window.QuranAISearchEngine && typeof window.QuranAISearchEngine.synthesizeGeminiAnswer === 'function') {
        window.QuranAISearchEngine.synthesizeGeminiAnswer(q, container);
      } else {
        container.innerHTML = `
          <div class="search-studio-welcome" style="border-color: rgba(245, 158, 11, 0.4);">
            <div style="font-weight: 700; color: #fbbf24; margin-bottom: 6px;">✨ AI Scholar Ready</div>
            <div style="color: #e2e8f0; font-size: 0.95rem;">
              Please configure your free Google Gemini API Key in the settings dialog (⚙️) to unlock live AI summaries.
            </div>
          </div>
        `;
      }
    },

    highlightText(text, query) {
      if (!text || !query) return text || '';
      const cleanQ = query.trim();
      if (!cleanQ) return text;

      // 1. Exact multi-word phrase boundary match
      if (cleanQ.includes(' ')) {
        const safePhrase = cleanQ.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const phraseRe = new RegExp('(^|[^\\p{L}\\p{M}\\d])(' + safePhrase + ')(?=[^\\p{L}\\p{M}\\d]|$)', 'giu');
        if (phraseRe.test(text)) {
          return text.replace(phraseRe, '$1<mark class="search-highlight">$2</mark>');
        }
      }

      // 2. Individual tokens (length >= 3) with Whole-Word Token Boundary Expansion
      const tokens = cleanQ
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 3);

      if (tokens.length === 0) {
        const shortToken = cleanQ.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const shortRe = new RegExp('(^|[^\\p{L}\\p{M}\\d])(' + shortToken + ')(?=[^\\p{L}\\p{M}\\d]|$)', 'giu');
        return text.replace(shortRe, '$1<mark class="search-highlight">$2</mark>');
      }

      // Sort tokens descending by length so longer patterns take precedence
      tokens.sort((a, b) => b.length - a.length);

      const ARABIC_DIACRITICS = '[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]';
      const tokenPatterns = tokens.map((t) => {
        const isArabicScript = /[\u0600-\u06FF]/.test(t);
        if (isArabicScript) {
          // Allow optional Quranic diacritics/tashkeel between each Arabic letter
          const letters = t.split('').map((ch) => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          const flexPattern = letters.join(ARABIC_DIACRITICS + '*');
          return '[\\p{L}\\p{M}\\d]*' + flexPattern + '[\\p{L}\\p{M}\\d]*';
        } else {
          const safeT = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return '[\\p{L}\\p{M}\\d]*' + safeT + '[\\p{L}\\p{M}\\d]*';
        }
      }).join('|');

      const wordRe = new RegExp('(^|[^\\p{L}\\p{M}\\d])(' + tokenPatterns + ')(?=[^\\p{L}\\p{M}\\d]|$)', 'giu');
      return text.replace(wordRe, '$1<mark class="search-highlight">$2</mark>');
    },

    onActivated() {
      if (!this.isInitialized) {
        this.init();
      }
      if (global.QuranAISearchEngine && !global.QuranAISearchEngine._indexed && typeof global.QuranAISearchEngine.init === 'function') {
        try { global.QuranAISearchEngine.init(); } catch (e) {}
      }
      const statsEl = document.getElementById('search-studio-index-stats');
      if (statsEl && global.QuranAISearchEngine && global.QuranAISearchEngine.index) {
        const cnt = global.QuranAISearchEngine.index.docCount || 0;
        if (cnt > 0) {
          statsEl.textContent = `${cnt.toLocaleString()} records indexed (6,236 Ayat, Topics, Duas, Commands & Roots)`;
        }
      }
    },

    escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    escapeAttr(str) {
      if (!str) return '';
      return String(str)
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/\n/g, ' ');
    }
  };

  // --- 4. EXPORT TO GLOBAL SCOPE & AUTO-BOOTLOADER ---
  global.SearchStudioEngine = SearchStudioEngine;

  function bootStudio() {
    if (typeof document !== 'undefined') {
      SearchStudioEngine.init();
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootStudio);
    } else {
      bootStudio();
    }
  }
})(typeof window !== 'undefined' ? window : this);
