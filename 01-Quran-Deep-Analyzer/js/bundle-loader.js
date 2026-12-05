/**
 * ============================================================================
 * Quran Deep Analyzer - Zero-CORS On-Demand Lazy Bundle Loader
 * (js/bundle-loader.js)
 * ============================================================================
 * Keeps initial first paint ultra-fast by loading heavy data & secondary
 * module scripts only when their corresponding tab is activated (or quietly
 * during browser idle time when Data Saver is off).
 * Works cleanly under both HTTP/PWA (Service Worker cached) and offline file://.
 * ============================================================================
 */
(function (global) {
  'use strict';

  const ASSET_VERSION = '4.0.4';

  const TAB_BUNDLE_GROUPS = {
    ayahs: { data: [], engines: [] },
    waqf: { data: [], engines: [] },
    notebook: { data: [], engines: [] },
    duas: {
      data: [`data/quran_duas_data.js?v=${ASSET_VERSION}`],
      engines: [`js/duas-engine.js?v=${ASSET_VERSION}`]
    },
    commands: {
      data: [`data/quran_commands_data.js?v=${ASSET_VERSION}`],
      engines: [`js/commands-engine.js?v=${ASSET_VERSION}`]
    },
    manners: {
      data: [`data/quran_manners_data.js?v=${ASSET_VERSION}`],
      engines: [`js/manners-engine.js?v=${ASSET_VERSION}`]
    },
    roots: {
      data: [`data/quran_core_data.js?v=${ASSET_VERSION}`],
      engines: [`js/morphology-engine.js?v=${ASSET_VERSION}`]
    },
    frequency: {
      data: [`data/quran_core_data.js?v=${ASSET_VERSION}`],
      engines: [`js/telemetry-engine.js?v=${ASSET_VERSION}`]
    },
    studio: {
      data: [
        `data/quran_core_data.js?v=${ASSET_VERSION}`,
        `data/quran_advanced_analytics_bundle.js?v=${ASSET_VERSION}`
      ],
      engines: [`js/analytics-studio.js?v=${ASSET_VERSION}`]
    },
    surahs: {
      data: [`data/quran_core_data.js?v=${ASSET_VERSION}`],
      engines: []
    },
    thematic: {
      data: [
        `data/quran_core_data.js?v=${ASSET_VERSION}`,
        `data/quran_exegetical_topics_bundle.js?v=${ASSET_VERSION}`
      ],
      engines: []
    },
    mutashabihat: {
      data: [`data/quran_core_data.js?v=${ASSET_VERSION}`],
      engines: []
    },
    search: {
      data: [
        `data/quran_core_data.js?v=${ASSET_VERSION}`,
        `data/quran_exegetical_topics_bundle.js?v=${ASSET_VERSION}`,
        `data/quran_advanced_analytics_bundle.js?v=${ASSET_VERSION}`,
        `data/quran_ayat_search_bundle.js?v=${ASSET_VERSION}`,
        `data/quran_duas_data.js?v=${ASSET_VERSION}`,
        `data/quran_commands_data.js?v=${ASSET_VERSION}`,
        `data/quran_manners_data.js?v=${ASSET_VERSION}`,
        `js/roman-urdu-translator.js?v=${ASSET_VERSION}`
      ],
      engines: [
        `js/ai-search-engine.js?v=${ASSET_VERSION}`,
        `js/search-studio.js?v=${ASSET_VERSION}`
      ]
    }
  };

  function canonicalKey(src) {
    return String(src || '').split('?')[0].replace(/^\.\//, '');
  }

  function hasExistingDomScript(baseKey) {
    if (typeof document === 'undefined' || !document.scripts) return false;
    for (let i = 0; i < document.scripts.length; i++) {
      const s = document.scripts[i];
      const attrSrc = s.getAttribute('src') || '';
      if (canonicalKey(attrSrc) === baseKey) {
        return true;
      }
    }
    return false;
  }

  const _inFlightScripts = new Map();
  const _loadedScripts = new Set();

  function loadScript(src) {
    const key = canonicalKey(src);
    if (!key) return Promise.resolve();
    if (_loadedScripts.has(key)) return Promise.resolve();
    if (_inFlightScripts.has(key)) return _inFlightScripts.get(key);

    if (hasExistingDomScript(key)) {
      _loadedScripts.add(key);
      return Promise.resolve();
    }

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => {
        _loadedScripts.add(key);
        _inFlightScripts.delete(key);
        resolve();
      };
      script.onerror = (err) => {
        _inFlightScripts.delete(key);
        console.warn(`[BundleLoader] Failed to load script ${src}:`, err);
        reject(new Error(`Failed to load ${src}`));
      };
      document.head.appendChild(script);
    });

    _inFlightScripts.set(key, promise);
    return promise;
  }

  const QuranBundleLoader = {
    _groupPromises: new Map(),
    _prewarmed: false,

    isLoaded(src) {
      const key = canonicalKey(src);
      return _loadedScripts.has(key) || hasExistingDomScript(key);
    },

    async ensureForTab(tabName) {
      const spec = TAB_BUNDLE_GROUPS[tabName];
      if (!spec || (spec.data.length === 0 && spec.engines.length === 0)) {
        return;
      }
      if (this._groupPromises.has(tabName)) {
        return this._groupPromises.get(tabName);
      }

      const task = (async () => {
        if (spec.data.length > 0) {
          await Promise.all(spec.data.map(src => loadScript(src)));
          if (global.CorpusEngine && typeof global.CorpusEngine.hydrateCoreData === 'function') {
            global.CorpusEngine.hydrateCoreData();
          }
        }
        if (spec.engines.length > 0) {
          for (const engSrc of spec.engines) {
            await loadScript(engSrc);
          }
        }
      })();

      this._groupPromises.set(tabName, task);
      try {
        await task;
      } catch (err) {
        this._groupPromises.delete(tabName);
        throw err;
      }
    },

    prewarmIdle() {
      if (this._prewarmed || typeof window === 'undefined') return;
      this._prewarmed = true;

      try {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) {
          return;
        }
      } catch (e) {}

      const queue = ['duas', 'commands', 'manners', 'surahs', 'studio', 'frequency', 'roots', 'search'];
      let idx = 0;

      const scheduleNext = () => {
        if (idx >= queue.length) return;
        const tab = queue[idx++];
        const runner = () => {
          this.ensureForTab(tab)
            .catch(() => {})
            .finally(() => {
              setTimeout(scheduleNext, 350);
            });
        };
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(runner, { timeout: 2500 });
        } else {
          setTimeout(runner, 900);
        }
      };

      setTimeout(scheduleNext, 1600);
    }
  };

  global.QuranBundleLoader = QuranBundleLoader;
})(typeof window !== 'undefined' ? window : this);
