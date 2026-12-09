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

  const ASSET_VERSION = '5.2.0';
  const OFFLINE_CACHE_NAME = 'quran-deep-analyzer-v5.2.0';
  const OFFLINE_PACK_STORAGE_KEY = 'quran_offline_pack_v5';

  function canUseSearchWorker() {
    return (
      typeof window !== 'undefined' &&
      typeof window.Worker !== 'undefined' &&
      window.location &&
      window.location.protocol !== 'file:'
    );
  }

  function buildSearchDataList() {
    const list = [
      `data/quran_core_data.js?v=${ASSET_VERSION}`,
      `data/quran_exegetical_topics_bundle.js?v=${ASSET_VERSION}`,
      `data/quran_advanced_analytics_bundle.js?v=${ASSET_VERSION}`,
      `data/quran_duas_data.js?v=${ASSET_VERSION}`,
      `data/quran_commands_data.js?v=${ASSET_VERSION}`,
      `data/quran_manners_data.js?v=${ASSET_VERSION}`,
      `js/roman-urdu-translator.js?v=${ASSET_VERSION}`
    ];
    // On HTTP/HTTPS, SearchWorker isolates quran_ayat_search_bundle.js (5.9 MB) off the main thread.
    // On file:// or worker-less environments, retain direct main-thread loading.
    if (!canUseSearchWorker()) {
      list.splice(3, 0, `data/quran_ayat_search_bundle.js?v=${ASSET_VERSION}`);
    }
    return list;
  }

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
      data: [
        `data/quran_core_data.js?v=${ASSET_VERSION}`,
        `data/quran_morphology_bundle.js?v=${ASSET_VERSION}`
      ],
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
      data: [], // Dynamically resolved in getTabSpec()
      engines: [
        `js/ai-search-engine.js?v=${ASSET_VERSION}`,
        `js/search-studio.js?v=${ASSET_VERSION}`
      ]
    }
  };

  function getTabSpec(tabName) {
    if (tabName === 'search') {
      return {
        data: buildSearchDataList(),
        engines: TAB_BUNDLE_GROUPS.search.engines
      };
    }
    return TAB_BUNDLE_GROUPS[tabName] || null;
  }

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
    ASSET_VERSION,
    OFFLINE_CACHE_NAME,
    _groupPromises: new Map(),
    _prewarmed: false,

    isLoaded(src) {
      const key = canonicalKey(src);
      return _loadedScripts.has(key) || hasExistingDomScript(key);
    },

    loadScript,

    loadTab(tabName) {
      return this.ensureForTab(tabName);
    },

    async ensureForTab(tabName) {
      const spec = getTabSpec(tabName);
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
      // Zero-Bloat Policy: never auto-inject heavy corpora (20+ MB) onto the main thread during idle.
      // Only warm lightweight daily Surah files into Service Worker CacheStorage over HTTP/HTTPS when Data Saver is off.
      if (this._prewarmed || typeof window === 'undefined') return;
      this._prewarmed = true;
      if (!window.location || window.location.protocol === 'file:' || typeof caches === 'undefined') {
        return;
      }

      try {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) {
          return;
        }
      } catch (e) {}

      const warmCacheOnly = async () => {
        try {
          const cache = await caches.open(OFFLINE_CACHE_NAME);
          const dailyUrls = ['001', '018', '036', '055', '067', '112', '113', '114'].map(
            id => `data/surahs_js/${id}.js`
          );
          for (const url of dailyUrls) {
            const hit = await cache.match(url, { ignoreSearch: true });
            if (!hit) {
              const resp = await fetch(url).catch(() => null);
              if (resp && resp.ok) await cache.put(url, resp);
            }
          }
        } catch (e) {}
      };

      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => { warmCacheOnly(); }, { timeout: 4000 });
      } else {
        setTimeout(warmCacheOnly, 2500);
      }
    },

    async getOfflinePackStatus() {
      const result = { cached: 0, total: 114, complete: false, supported: true };
      if (typeof window === 'undefined' || !window.location || window.location.protocol === 'file:') {
        result.supported = false;
        result.cached = 114;
        result.complete = true;
        return result;
      }
      if (typeof caches === 'undefined') {
        result.supported = false;
        return result;
      }
      try {
        const cache = await caches.open(OFFLINE_CACHE_NAME);
        const keys = await cache.keys();
        const surahSet = new Set();
        keys.forEach(req => {
          const m = String(req.url || '').match(/\/data\/surahs_js\/(\d{3})\.js/i);
          if (m) surahSet.add(m[1]);
        });
        result.cached = surahSet.size;
        result.complete = surahSet.size >= 114;
      } catch (e) {}
      return result;
    },

    async downloadOfflineQuranPack(onProgress) {
      if (typeof window === 'undefined' || !window.location || window.location.protocol === 'file:') {
        if (typeof onProgress === 'function') onProgress(114, 114);
        return { cached: 114, total: 114, ok: true };
      }
      if (typeof caches === 'undefined') {
        throw new Error('Offline CacheStorage is not available in this browser context.');
      }

      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const total = 114;
      let completed = 0;
      const batchSize = 8;

      for (let start = 1; start <= total; start += batchSize) {
        const batch = [];
        for (let s = start; s < start + batchSize && s <= total; s++) {
          const pad = String(s).padStart(3, '0');
          const url = `data/surahs_js/${pad}.js`;
          batch.push((async () => {
            const existing = await cache.match(url, { ignoreSearch: true });
            if (!existing) {
              const resp = await fetch(`${url}?v=${ASSET_VERSION}`);
              if (!resp || !resp.ok) throw new Error(`HTTP ${resp ? resp.status : 'err'} for ${url}`);
              await cache.put(url, resp);
            }
            completed++;
            if (typeof onProgress === 'function') onProgress(completed, total);
          })());
        }
        await Promise.all(batch);
      }

      // Also ensure search & guide bundles are cached for full offline scholarship
      const extraAssets = [
        'data/quran_duas_data.js',
        'data/quran_commands_data.js',
        'data/quran_manners_data.js',
        'data/quran_ayat_search_bundle.js'
      ];
      for (const extra of extraAssets) {
        try {
          const existing = await cache.match(extra, { ignoreSearch: true });
          if (!existing) {
            const r = await fetch(`${extra}?v=${ASSET_VERSION}`);
            if (r && r.ok) await cache.put(extra, r);
          }
        } catch (e) {}
      }

      try {
        localStorage.setItem(OFFLINE_PACK_STORAGE_KEY, 'true');
      } catch (e) {}
      return { cached: completed, total, ok: true };
    }
  };

  global.QuranBundleLoader = QuranBundleLoader;
})(typeof window !== 'undefined' ? window : this);
