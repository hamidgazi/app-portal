/**
 * ============================================================================
 * Pincode Radar v2.0 — Industrial Logistics Search Engine & Mobile PWA
 * ============================================================================
 * Architecture:
 * - Mathematical Integer Range Binary Search (< 0.05 ms) on sorted Uint32Array
 * - Bidirectional Indian City Alias Graph + Levenshtein Dictionary Typo Rescue
 * - Unserviceable Pin Recovery: Top-5 Nearest Covered Pincodes via Binary Expansion
 * - Exact 6-Digit Hero Verdict Spotlight + Compact 98px High-Density List Cards
 * - Dual-Theme Engine (True AMOLED Pitch Black + High-Contrast Daylight Mode)
 * - Procedural Web Audio UI + Dual-Modality Hardware Vibration Haptics
 * - Client-Side RFC-4180 CSV/TSV & JSON Dictionary Compiler (< 150 ms)
 * - Strict Zero-Music Jurisprudence (GEMINI.md Directive 7)
 * - Defensive Bootloader Isolation (try/catch per module) per LESSONS §4.1
 * ============================================================================
 */

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.PincodeApp = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CURRENT_APP_VERSION = '2.0.0';

  // Application Global State
  const State = {
    db: null,             // { d: string[], r: Array<[pin, disp, orig, ret, city, state, oda]> }
    pins: null,           // Uint32Array of pre-sorted pincodes
    dLower: null,         // Array of lowercased dictionary strings
    metroMask: null,      // Uint8Array marking metro cities & hubs
    vocabWords: null,     // Array<{ word: string, dictIds: number[] }> for <0.3ms fuzzy rescue
    currentQuery: '',
    activeFilter: 'all',  // 'all' | 'oda' | 'standard' | 'metro'
    currentMatches: [],   // Array of matched row references
    totalMatchesCount: 0,
    renderedCount: 0,
    pageSize: 50,
    searchDebounceTimer: null,
    fuzzySuggestion: null,
    activeHighlightTokens: [],
    audioContext: null,
    audioAvailable: false,
    isMuted: (typeof localStorage !== 'undefined') ? (localStorage.getItem('pincode_audio_muted') === '1') : false,
    theme: (typeof localStorage !== 'undefined') ? (localStorage.getItem('pincode_theme_v2') || 'amoled') : 'amoled',
    keyboardMode: 'numeric',
    recentSearches: []
  };

  // Metro centers catalog for quick filter
  const METRO_KEYWORDS = [
    'delhi', 'mumbai', 'bangalore', 'kolkata', 'chennai', 'hyderabad', 'ahmedabad', 'pune'
  ];

  // Canonical bidirectional Indian city & courier hub aliases
  const INDIAN_CITY_ALIASES = {
    'bengaluru': ['bangalore', 'blr'],
    'bangalore': ['bengaluru', 'blr'],
    'blr': ['bangalore', 'bengaluru'],
    'mumbai': ['bombay', 'bom'],
    'bombay': ['mumbai', 'bom'],
    'kolkata': ['calcutta', 'ccu'],
    'calcutta': ['kolkata', 'ccu'],
    'chennai': ['madras', 'maa'],
    'madras': ['chennai', 'maa'],
    'gurugram': ['gurgaon'],
    'gurgaon': ['gurugram'],
    'prayagraj': ['allahabad'],
    'allahabad': ['prayagraj'],
    'varanasi': ['benares', 'banaras', 'kashi'],
    'benares': ['varanasi'],
    'banaras': ['varanasi'],
    'vadodara': ['baroda'],
    'baroda': ['vadodara'],
    'visakhapatnam': ['vizag', 'waltair'],
    'vizag': ['visakhapatnam'],
    'kochi': ['cochin'],
    'cochin': ['kochi'],
    'thiruvananthapuram': ['trivandrum'],
    'trivandrum': ['thiruvananthapuram'],
    'mysuru': ['mysore'],
    'mysore': ['mysuru'],
    'mangaluru': ['mangalore'],
    'mangalore': ['mangaluru'],
    'pune': ['poona'],
    'poona': ['pune'],
    'hubballi': ['hubli'],
    'hubli': ['hubballi'],
    'belagavi': ['belgaum'],
    'belgaum': ['belagavi'],
    'kalaburagi': ['gulbarga'],
    'gulbarga': ['kalaburagi'],
    'shivamogga': ['shimoga'],
    'shimoga': ['shivamogga'],
    'tumakuru': ['tumkur'],
    'tumkur': ['tumakuru'],
    'ballari': ['bellary'],
    'bellary': ['ballari'],
    'vijayapura': ['bijapur'],
    'bijapur': ['vijayapura'],
    'puducherry': ['pondicherry'],
    'pondicherry': ['puducherry'],
    'kozhikode': ['calicut'],
    'calicut': ['kozhikode'],
    'thrissur': ['trichur'],
    'trichur': ['thrissur'],
    'kollam': ['quilon'],
    'quilon': ['kollam'],
    'alappuzha': ['alleppey'],
    'alleppey': ['alappuzha'],
    'palakkad': ['palghat'],
    'palghat': ['palakkad'],
    'kannur': ['cannanore'],
    'cannanore': ['kannur'],
    'ayodhya': ['faizabad'],
    'faizabad': ['ayodhya'],
    'sambhajinagar': ['aurangabad'],
    'aurangabad': ['sambhajinagar'],
    'ahilyanagar': ['ahmednagar'],
    'ahmednagar': ['ahilyanagar'],
    'dharashiv': ['osmanabad'],
    'osmanabad': ['dharashiv'],
    'narmadapuram': ['hoshangabad'],
    'hoshangabad': ['narmadapuram'],
    'jamshedpur': ['tatanagar'],
    'tatanagar': ['jamshedpur'],
    'newdelhi': ['delhi'],
    'ndls': ['delhi']
  };

  /* ==========================================================================
     1. Inline Crisp 1.75px Vector Icons (Zero Cartoon Emojis)
     ========================================================================== */

  const SVG_COPY_MICRO =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>' +
    '</svg>';

  const SVG_PIN_LOC =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>' +
    '</svg>';

  const SVG_STD_CHECK =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' +
    '</svg>';

  const SVG_ODA_ALERT =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' +
    '</svg>';

  const SVG_INFO_CIRCLE =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' +
    '</svg>';

  /* ==========================================================================
     2. Search Engine Core Algorithms (Binary Range + Alias + Fuzzy Rescue)
     ========================================================================== */

  /**
   * Fast lower bound binary search on sorted Uint32Array
   */
  function lowerBound(arr, val) {
    let low = 0, high = arr.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (arr[mid] < val) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    return low;
  }

  /**
   * Fast upper bound binary search on sorted Uint32Array
   */
  function upperBound(arr, val) {
    let low = 0, high = arr.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (arr[mid] <= val) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    return low;
  }

  /**
   * Resolves canonical + historical Indian city aliases for a lowercased token
   */
  function resolveCityAliases(token) {
    if (!token) return [];
    const t = String(token).trim().toLowerCase();
    const aliases = INDIAN_CITY_ALIASES[t];
    if (!aliases || aliases.length === 0) return [t];
    return [t].concat(aliases);
  }

  /**
   * Bounded Levenshtein edit distance for <0.3ms vocabulary typo correction
   */
  function boundedLevenshtein(a, b, maxDist) {
    const la = a.length;
    const lb = b.length;
    if (Math.abs(la - lb) > maxDist) return maxDist + 1;

    const prev = new Array(lb + 1);
    const curr = new Array(lb + 1);
    for (let j = 0; j <= lb; j++) prev[j] = j;

    for (let i = 1; i <= la; i++) {
      curr[0] = i;
      let rowMin = curr[0];
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= lb; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        const val = Math.min(
          prev[j] + 1,
          curr[j - 1] + 1,
          prev[j - 1] + cost
        );
        curr[j] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
      for (let j = 0; j <= lb; j++) prev[j] = curr[j];
    }
    return prev[lb];
  }

  /**
   * Builds compact deduplicated alphabetic word vocabulary from dictionary strings
   */
  function buildVocabularyIndex(dLower) {
    if (!dLower) return [];
    const wordMap = new Map();
    for (let i = 0; i < dLower.length; i++) {
      const parts = dLower[i].split(/[^a-z]+/);
      for (let p = 0; p < parts.length; p++) {
        const w = parts[p];
        if (w.length < 4 || w.length > 18) continue;
        let ids = wordMap.get(w);
        if (!ids) {
          ids = [];
          wordMap.set(w, ids);
        }
        ids.push(i);
      }
    }
    const vocab = [];
    wordMap.forEach(function (dictIds, word) {
      vocab.push({ word: word, dictIds: dictIds });
    });
    return vocab;
  }

  /**
   * Evaluates if a record passes the active filter chip
   */
  function passesFilter(row, filterType) {
    if (filterType === 'all') return true;
    if (filterType === 'oda') return row[6] === 1;
    if (filterType === 'standard') return row[6] === 0 || row[6] === -1;
    if (filterType === 'metro') {
      if (!State.metroMask) return true;
      return State.metroMask[row[4]] === 1 || State.metroMask[row[1]] === 1;
    }
    return true;
  }

  /**
   * Mathematical Integer Range Binary Search for Pincode prefix / exact queries
   */
  function searchPincodePrefix(prefixStr, filterType) {
    const pStr = prefixStr.trim();
    if (!pStr || !/^\d{1,6}$/.test(pStr)) {
      return { matches: [], total: 0, highlightTokens: [] };
    }

    const len = pStr.length;
    const val = parseInt(pStr, 10);
    const multiplier = Math.pow(10, 6 - len);
    const minVal = val * multiplier;
    const maxVal = minVal + multiplier - 1;

    const start = lowerBound(State.pins, minVal);
    const end = upperBound(State.pins, maxVal);

    if (start >= end) {
      return { matches: [], total: 0, highlightTokens: [pStr] };
    }

    const rows = State.db.r;

    if (filterType === 'all') {
      const total = end - start;
      const matches = [];
      for (let i = start; i < end; i++) {
        matches.push(rows[i]);
      }
      return { matches: matches, total: total, highlightTokens: [pStr] };
    }

    const matches = [];
    for (let i = start; i < end; i++) {
      const row = rows[i];
      if (passesFilter(row, filterType)) {
        matches.push(row);
      }
    }

    return { matches: matches, total: matches.length, highlightTokens: [pStr] };
  }

  /**
   * Scans outward from binary search insertion index to suggest nearest covered pincodes
   * when an entered 6-digit pincode is unserviceable.
   */
  function findNearestPincodes(targetPinInt, limit) {
    const maxItems = limit || 5;
    if (!State.pins || !State.db || State.pins.length === 0) return [];
    const pinInt = parseInt(targetPinInt, 10);
    if (isNaN(pinInt)) return [];

    const idx = lowerBound(State.pins, pinInt);
    const len = State.pins.length;
    const windowRadius = 45;
    const lowBound = Math.max(0, idx - windowRadius);
    const highBound = Math.min(len - 1, idx + windowRadius);

    const p4 = Math.floor(pinInt / 100);
    const p3 = Math.floor(pinInt / 1000);
    const candidates = [];

    for (let i = lowBound; i <= highBound; i++) {
      const candPin = State.pins[i];
      if (candPin === pinInt) continue;
      const diff = Math.abs(candPin - pinInt);
      const same4 = Math.floor(candPin / 100) === p4 ? 0 : 1;
      const same3 = Math.floor(candPin / 1000) === p3 ? 0 : 1;
      candidates.push({
        idx: i,
        score: (same3 * 10000000) + (same4 * 100000) + diff
      });
    }

    candidates.sort(function (a, b) {
      return a.score - b.score;
    });

    const out = [];
    const d = State.db.d;
    const rows = State.db.r;
    for (let k = 0; k < candidates.length && out.length < maxItems; k++) {
      const row = rows[candidates[k].idx];
      out.push({
        pincode: row[0],
        city: d[row[4]] || '',
        state: d[row[5]] || '',
        oda: row[6],
        delta: Math.abs(row[0] - pinInt)
      });
    }
    return out;
  }

  /**
   * Collects records matching token bitmasks across city, state, dispatch, origin, return
   */
  function filterRowsByTokenMasks(rows, tokenMasks, filterType) {
    const matches = [];
    const numTokens = tokenMasks.length;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!passesFilter(row, filterType)) {
        continue;
      }

      let allTokensMatch = true;
      for (let t = 0; t < numTokens; t++) {
        const mask = tokenMasks[t];
        if (
          mask[row[4]] !== 1 && // city
          mask[row[5]] !== 1 && // state
          mask[row[1]] !== 1 && // dispatch
          mask[row[2]] !== 1 && // origin
          mask[row[3]] !== 1    // return
        ) {
          allTokensMatch = false;
          break;
        }
      }

      if (allTokensMatch) {
        matches.push(row);
      }
    }
    return matches;
  }

  /**
   * High-Speed Multi-Token Substring Search with Alias Expansion & Fuzzy Typo Rescue
   */
  function searchTextQuery(queryStr, filterType) {
    const tokens = queryStr.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rows = State.db.r;

    if (tokens.length === 0) {
      return getAllFiltered(filterType);
    }

    const numDict = State.dLower.length;
    const tokenMasks = [];
    const activeTokens = [];
    let allTokensMatchedDict = true;

    for (let t = 0; t < tokens.length; t++) {
      const token = tokens[t];
      const candidates = resolveCityAliases(token);
      const mask = new Uint8Array(numDict);
      let anyMatch = false;

      for (let i = 0; i < numDict; i++) {
        const dictStr = State.dLower[i];
        for (let c = 0; c < candidates.length; c++) {
          if (dictStr.indexOf(candidates[c]) !== -1) {
            mask[i] = 1;
            anyMatch = true;
            break;
          }
        }
      }

      for (let c = 0; c < candidates.length; c++) {
        if (activeTokens.indexOf(candidates[c]) === -1) {
          activeTokens.push(candidates[c]);
        }
      }

      if (!anyMatch) {
        allTokensMatchedDict = false;
        break;
      }
      tokenMasks.push(mask);
    }

    if (allTokensMatchedDict) {
      const matches = filterRowsByTokenMasks(rows, tokenMasks, filterType);
      return {
        matches: matches,
        total: matches.length,
        fuzzySuggestion: null,
        highlightTokens: activeTokens
      };
    }

    // Bounded Levenshtein Typo Rescue (single alphabetic word 4..16 chars only)
    if (tokens.length === 1 && /^[a-z]{4,16}$/.test(tokens[0])) {
      const qTok = tokens[0];
      if (!State.vocabWords && State.dLower) {
        State.vocabWords = buildVocabularyIndex(State.dLower);
      }
      const vocab = State.vocabWords;
      if (vocab && vocab.length > 0) {
        const maxDist = qTok.length <= 5 ? 1 : 2;
        let bestWord = null;
        let bestDist = maxDist + 1;
        let bestDictIds = null;

        for (let v = 0; v < vocab.length; v++) {
          const entry = vocab[v];
          const dist = boundedLevenshtein(qTok, entry.word, maxDist);
          if (dist <= maxDist) {
            const maxLen = Math.max(qTok.length, entry.word.length);
            const sim = 1.0 - (dist / maxLen);
            if (sim >= 0.74 && (dist < bestDist || (dist === bestDist && entry.dictIds.length > (bestDictIds ? bestDictIds.length : 0)))) {
              bestDist = dist;
              bestWord = entry.word;
              bestDictIds = entry.dictIds;
            }
          }
        }

        if (bestWord && bestDictIds) {
          const fMask = new Uint8Array(numDict);
          for (let k = 0; k < bestDictIds.length; k++) {
            fMask[bestDictIds[k]] = 1;
          }
          const fuzzyMatches = filterRowsByTokenMasks(rows, [fMask], filterType);
          return {
            matches: fuzzyMatches,
            total: fuzzyMatches.length,
            fuzzySuggestion: bestWord,
            highlightTokens: [bestWord]
          };
        }
      }
    }

    return { matches: [], total: 0, fuzzySuggestion: null, highlightTokens: [] };
  }

  /**
   * Returns all records filtered by the active chip
   */
  function getAllFiltered(filterType) {
    const rows = State.db.r;
    if (filterType === 'all') {
      return { matches: rows.slice(), total: rows.length, fuzzySuggestion: null, highlightTokens: [] };
    }

    const matches = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (passesFilter(row, filterType)) {
        matches.push(row);
      }
    }
    return { matches: matches, total: matches.length, fuzzySuggestion: null, highlightTokens: [] };
  }

  /**
   * Smart Address Extractor: Extracts 6-digit Indian postal code from messy address or text string.
   */
  function extractPincodeFromText(text) {
    if (!text || typeof text !== 'string') return null;
    const spacedMatch = text.match(/\b([1-9][0-9]{2})\s*[- ]\s*([0-9]{3})\b/);
    if (spacedMatch) {
      return spacedMatch[1] + spacedMatch[2];
    }
    const pinMatch = text.match(/\b([1-9][0-9]{5})\b/);
    if (pinMatch) {
      return pinMatch[1];
    }
    return null;
  }

  /**
   * Master query routing function
   */
  function executeSearch(queryStr, filterType) {
    const q = String(queryStr || '').trim();
    if (!q) {
      return getAllFiltered(filterType || 'all');
    }

    if (/^\d+$/.test(q)) {
      return searchPincodePrefix(q, filterType || 'all');
    } else {
      const embeddedPin = extractPincodeFromText(q);
      if (embeddedPin) {
        return searchPincodePrefix(embeddedPin, filterType || 'all');
      }
      return searchTextQuery(q, filterType || 'all');
    }
  }

  /* ==========================================================================
     3. Record Resolver & Clipboard Formatter
     ========================================================================== */

  function resolveRecord(row) {
    if (!row || !State.db) return null;
    const d = State.db.d;
    return {
      pincode: row[0],
      dispatch_center: d[row[1]] || '',
      origin_center: d[row[2]] || '',
      return_center: d[row[3]] || '',
      city: d[row[4]] || '',
      state: d[row[5]] || '',
      oda: row[6],
      oda_status: row[6] === 1 ? 'ODA' : (row[6] === 0 ? 'Standard Delivery' : 'Unspecified')
    };
  }

  function formatCopyPayload(rec) {
    const statusLabel = rec.oda === 1
      ? 'ODA (Extended SLA / Surcharge)'
      : (rec.oda === 0 ? 'Standard Delivery' : 'Standard (Unspecified)');

    return (
      'PIN: ' + rec.pincode + ' | ' +
      'City: ' + rec.city + ' | ' +
      'State: ' + rec.state + ' | ' +
      'Dispatch Hub: ' + rec.dispatch_center + ' | ' +
      'Status: ' + statusLabel
    );
  }

  /* ==========================================================================
     4. Dual-Modality Procedural Audio & Hardware Haptics (Zero-Music Compliant)
     ========================================================================== */

  function triggerHaptic(pattern) {
    if (State.isMuted) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (e) {}
    }
  }

  function getAudioContext() {
    if (!State.audioContext && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        State.audioContext = new AudioCtor();
        State.audioAvailable = true;
      } catch (err) {
        console.warn('[Audio] Web Audio initialization warning:', err);
      }
    }
    if (State.audioContext && State.audioContext.state === 'suspended') {
      State.audioContext.resume().catch(function () {});
    }
    return State.audioContext;
  }

  function playKeyClick() {
    triggerHaptic(8);
    if (State.isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.015);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.016);
    } catch (e) {}
  }

  function playStatusVerdictSound(isOda) {
    triggerHaptic(isOda ? [40, 30, 55] : 16);
    if (State.isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (!isOda) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.15, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(260, now);
        osc2.frequency.setValueAtTime(200, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.08);
        osc2.stop(now + 0.08);
      }
    } catch (e) {}
  }

  function playPopSound() {
    triggerHaptic(12);
    if (State.isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.07);
    } catch (e) {}
  }

  /* ==========================================================================
     5. UI Rendering Engine (Highlighting, Hero Verdicts, Slim Cards, Rescue)
     ========================================================================== */

  function escapeHTML(str) {
    if (!str && str !== 0) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatChunkedPin(pinNum) {
    const s = String(pinNum);
    return (s.length === 6) ? (s.slice(0, 3) + ' ' + s.slice(3)) : s;
  }

  /**
   * Formats 6-digit pincode with Miller's Law chunking + prefix highlighting
   */
  function renderHighlightedPincode(pinStr, prefixStr) {
    if (!prefixStr || !/^\d{1,6}$/.test(prefixStr) || pinStr.indexOf(prefixStr) !== 0) {
      return escapeHTML(formatChunkedPin(pinStr));
    }
    const len = prefixStr.length;
    if (len === 6) {
      return '<mark class="pin-hl">' + escapeHTML(pinStr.slice(0, 3) + ' ' + pinStr.slice(3)) + '</mark>';
    }
    if (len <= 3) {
      const hi = pinStr.slice(0, len);
      const mid = pinStr.slice(len, 3);
      const rest = pinStr.slice(3);
      return '<mark class="pin-hl">' + escapeHTML(hi) + '</mark>' + escapeHTML(mid + ' ' + rest);
    }
    // len 4 or 5: highlight spans across the cognitive 3-3 gap cleanly
    const hi1 = pinStr.slice(0, 3);
    const hi2 = pinStr.slice(3, len);
    const tail = pinStr.slice(len);
    return '<mark class="pin-hl">' + escapeHTML(hi1 + ' ' + hi2) + '</mark>' + escapeHTML(tail);
  }

  /**
   * Safely highlights matched query substrings inside city/state/hub text
   */
  function highlightTextMatches(rawText, tokens) {
    if (!rawText) return '';
    if (!tokens || tokens.length === 0) return escapeHTML(rawText);

    const cleanTokens = [];
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (tk && tk.length >= 2 && !/^\d+$/.test(tk)) {
        cleanTokens.push(tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      }
    }
    if (cleanTokens.length === 0) return escapeHTML(rawText);

    const re = new RegExp('(' + cleanTokens.join('|') + ')', 'gi');
    const parts = String(rawText).split(re);
    let out = '';
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        out += '<mark class="txt-hl">' + escapeHTML(parts[i]) + '</mark>';
      } else {
        out += escapeHTML(parts[i]);
      }
    }
    return out;
  }

  /**
   * Generates card markup: Hero Verdict Spotlight on exact 6-digit match OR slim 98px card in list mode
   */
  function renderCardHTML(row, index, isHeroVerdict, highlightTokens) {
    const rec = resolveRecord(row);
    if (!rec) return '';

    const pinStr = String(rec.pincode);
    const prefixToken = (highlightTokens && highlightTokens.length === 1 && /^\d{1,6}$/.test(highlightTokens[0]))
      ? highlightTokens[0]
      : '';
    const formattedPinHtml = renderHighlightedPincode(pinStr, prefixToken);

    let statusClass = 'status-unspecified';
    let badgeHTML = '';

    if (rec.oda === 1) {
      statusClass = 'status-oda';
      badgeHTML = (
        '<span class="oda-badge oda-badge-warning" aria-label="ODA: Remote Area (Extra Surcharge / +1-2 Days)">' +
          '<span class="badge-headline">' + SVG_ODA_ALERT + '<span>ODA: Remote Area</span></span>' +
          '<span class="badge-subtext">Extra Surcharge &bull; +1&ndash;2 Days</span>' +
        '</span>'
      );
    } else if (rec.oda === 0) {
      statusClass = 'status-standard';
      badgeHTML = (
        '<span class="oda-badge oda-badge-standard" aria-label="Standard Delivery (Normal Rate & Regular Speed)">' +
          '<span class="badge-headline">' + SVG_STD_CHECK + '<span>Standard Delivery</span></span>' +
          '<span class="badge-subtext">Normal Rate &bull; Regular Speed</span>' +
        '</span>'
      );
    } else {
      badgeHTML = (
        '<span class="oda-badge oda-badge-unspecified" aria-label="Standard Delivery (Regular Speed)">' +
          '<span class="badge-headline">' + SVG_INFO_CIRCLE + '<span>Standard Delivery</span></span>' +
          '<span class="badge-subtext">Regular Speed</span>' +
        '</span>'
      );
    }

    const isUnified = (rec.dispatch_center === rec.origin_center && rec.dispatch_center === rec.return_center);
    let hubLinesHTML = '';

    if (isUnified) {
      hubLinesHTML = (
        '<div class="hub-line"><span class="hub-key">Hub</span> <span class="hub-val">' + highlightTextMatches(rec.dispatch_center, highlightTokens) + '</span></div>' +
        '<div class="hub-line hub-line-unified"><span>Unified: Dispatch &bull; Origin &bull; Return</span></div>'
      );
    } else {
      hubLinesHTML = '<div class="hub-line"><span class="hub-key">Dispatch</span> <span class="hub-val">' + highlightTextMatches(rec.dispatch_center, highlightTokens) + '</span></div>';
      if (rec.origin_center !== rec.dispatch_center) {
        hubLinesHTML += '<div class="hub-line"><span class="hub-key">Origin</span> <span class="hub-val">' + highlightTextMatches(rec.origin_center, highlightTokens) + '</span></div>';
      }
      if (rec.return_center !== rec.dispatch_center) {
        hubLinesHTML += '<div class="hub-line"><span class="hub-key">Return</span> <span class="hub-val">' + highlightTextMatches(rec.return_center, highlightTokens) + '</span></div>';
      }
    }

    const heroClass = isHeroVerdict ? ' is-hero-verdict' : '';
    const heroKicker = isHeroVerdict
      ? '<div class="hero-verdict-kicker"><span>Serviceability Verdict</span><span>Tap anywhere to copy</span></div>'
      : '';
    const heroFooter = isHeroVerdict
      ? '<div class="card-hero-footer">' +
          '<button class="btn-card-copy" type="button" aria-label="Copy ' + rec.pincode + ' details">' +
            SVG_COPY_MICRO + '<span>Copy Dispatch Summary</span>' +
          '</button>' +
        '</div>'
      : '';

    const copyMicro = isHeroVerdict
      ? ''
      : '<span class="card-copy-micro" title="Tap card to copy">' + SVG_COPY_MICRO + '</span>';

    return (
      '<article class="pincode-card ' + statusClass + heroClass + '" data-index="' + index + '" data-pin="' + rec.pincode + '" role="article" tabindex="0">' +
        heroKicker +
        '<div class="card-header-row">' +
          '<div class="card-pin-wrap">' +
            '<span class="card-pincode">' + formattedPinHtml + '</span>' +
            copyMicro +
          '</div>' +
          badgeHTML +
        '</div>' +
        '<div class="card-location-row">' +
          '<span class="location-icon" aria-hidden="true">' + SVG_PIN_LOC + '</span>' +
          '<span class="location-text">' + highlightTextMatches(rec.city, highlightTokens) + ', ' + highlightTextMatches(rec.state, highlightTokens) + '</span>' +
        '</div>' +
        '<div class="card-hub-box">' +
          hubLinesHTML +
        '</div>' +
        heroFooter +
      '</article>'
    );
  }

  /**
   * Renders the current slice of matches OR Unserviceable Nearest-Pin Rescue panel
   */
  function renderResults(append) {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('results-container');
    const emptyState = document.getElementById('empty-state');
    const emptyTitle = document.getElementById('empty-title');
    const emptyDesc = document.getElementById('empty-description');
    const rescueBox = document.getElementById('nearest-rescue-box');
    const rescueList = document.getElementById('nearest-rescue-list');
    const loadMoreContainer = document.getElementById('load-more-container');
    const btnLoadMore = document.getElementById('btn-load-more');
    const statsMatchBadge = document.getElementById('stats-match-badge');

    if (!container) return;

    const matches = State.currentMatches;
    const total = State.totalMatchesCount;
    const qClean = State.currentQuery.trim();
    const isExactSix = /^\d{6}$/.test(qClean);

    if (total === 0) {
      container.innerHTML = '';
      State.renderedCount = 0;
      if (loadMoreContainer) loadMoreContainer.style.display = 'none';

      if (emptyState) {
        emptyState.style.display = 'flex';
        if (isExactSix) {
          emptyState.className = 'empty-state is-unserviceable';
          if (emptyTitle) emptyTitle.textContent = 'Not Serviceable: ' + formatChunkedPin(qClean);
          if (emptyDesc) {
            emptyDesc.textContent = (State.activeFilter !== 'all')
              ? 'No coverage under "' + State.activeFilter.toUpperCase() + '" filter. Tap Show All or try a nearby covered pincode below:'
              : 'This 6-digit pincode is outside current courier coverage. Check the nearest serviceable hubs below:';
          }
          const nearest = findNearestPincodes(parseInt(qClean, 10), 5);
          if (rescueBox && rescueList && nearest.length > 0) {
            rescueBox.style.display = 'block';
            rescueList.innerHTML = nearest.map(function (item) {
              const dotClass = item.oda === 1 ? 'chip-dot-oda' : 'chip-dot-std';
              return (
                '<button type="button" class="rescue-chip" data-pin="' + item.pincode + '">' +
                  '<span class="chip-status-dot ' + dotClass + '" aria-hidden="true"></span>' +
                  '<span class="rescue-pin">' + formatChunkedPin(item.pincode) + '</span>' +
                  '<span class="rescue-city">' + escapeHTML(item.city) + '</span>' +
                '</button>'
              );
            }).join('');
          } else if (rescueBox) {
            rescueBox.style.display = 'none';
          }
        } else {
          emptyState.className = 'empty-state';
          if (emptyTitle) emptyTitle.textContent = 'No Matching Pincodes';
          if (emptyDesc) emptyDesc.textContent = 'No records matched "' + qClean + '". Try checking for typos or searching by city, district, or state.';
          if (rescueBox) rescueBox.style.display = 'none';
        }
      }

      if (statsMatchBadge) {
        statsMatchBadge.textContent = isExactSix ? 'Not serviceable (0 hits)' : '0 pincodes found';
      }
      return;
    }

    if (emptyState) {
      emptyState.style.display = 'none';
      emptyState.className = 'empty-state';
    }
    if (rescueBox) rescueBox.style.display = 'none';

    const isHero = (total === 1 || isExactSix) && !append;
    const startIndex = append ? State.renderedCount : 0;
    const endIndex = Math.min(startIndex + State.pageSize, total);

    let htmlChunk = '';
    for (let i = startIndex; i < endIndex; i++) {
      htmlChunk += renderCardHTML(matches[i], i, isHero && i === 0, State.activeHighlightTokens);
    }

    if (append) {
      container.insertAdjacentHTML('beforeend', htmlChunk);
    } else {
      container.innerHTML = htmlChunk;
    }

    State.renderedCount = endIndex;

    if (statsMatchBadge) {
      if (State.fuzzySuggestion) {
        statsMatchBadge.textContent = 'Closest match "' + State.fuzzySuggestion + '" (' + total.toLocaleString() + ')';
      } else if (!qClean && State.activeFilter === 'all') {
        statsMatchBadge.textContent = 'Showing ' + State.renderedCount + ' of ' + total.toLocaleString() + ' pincodes';
      } else if (total <= State.pageSize) {
        statsMatchBadge.textContent = total === 1
          ? 'Exact match verified'
          : ('Showing all ' + total.toLocaleString() + ' matching pincodes');
      } else {
        statsMatchBadge.textContent = 'Found ' + total.toLocaleString() + ' • Showing ' + State.renderedCount;
      }
    }

    if (loadMoreContainer && btnLoadMore) {
      if (State.renderedCount < total) {
        loadMoreContainer.style.display = 'flex';
        const remaining = total - State.renderedCount;
        const nextBatch = Math.min(remaining, State.pageSize);
        btnLoadMore.textContent = 'Load More (+' + nextBatch + ') • ' + State.renderedCount + ' of ' + total.toLocaleString();
      } else {
        loadMoreContainer.style.display = 'none';
      }
    }
  }

  /**
   * Synchronizes the 6-dot progress indicator inside the POS Pin Pad
   */
  function updateDigitDots(val) {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    const dots = document.querySelectorAll('#pin-progress-dots .pin-dot');
    if (!dots || dots.length === 0) return;

    const clean = /^\d+$/.test(String(val || '').trim()) ? String(val).trim() : '';
    const count = Math.min(clean.length, 6);
    const isComplete = count === 6;

    for (let i = 0; i < dots.length; i++) {
      if (dots[i].classList) {
        if (i < count) {
          dots[i].classList.add('filled');
          if (isComplete) {
            dots[i].classList.add('complete');
          } else {
            dots[i].classList.remove('complete');
          }
        } else {
          dots[i].classList.remove('filled');
          dots[i].classList.remove('complete');
        }
      }
    }
  }

  /**
   * Performs immediate reactive search update & resets scroll viewport cleanly
   */
  function performSearch() {
    const startTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    const result = executeSearch(State.currentQuery, State.activeFilter);
    State.currentMatches = result.matches;
    State.totalMatchesCount = result.total;
    State.fuzzySuggestion = result.fuzzySuggestion || null;
    State.activeHighlightTokens = result.highlightTokens || [];

    updateDigitDots(State.currentQuery);
    renderResults(false);

    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      try {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } catch (e) {
        window.scrollTo(0, 0);
      }
    }

    const endTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const elapsedMs = endTime - startTime;
    const statsSpeedBadge = typeof document !== 'undefined' ? document.getElementById('stats-speed-badge') : null;
    if (statsSpeedBadge) {
      const label = (elapsedMs < 0.1) ? '< 0.1 ms' : (elapsedMs.toFixed(2) + ' ms');
      statsSpeedBadge.innerHTML =
        '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5h-6.5L13 2z"/>' +
        '</svg><span>' + label + '</span>';
    }
  }

  /* ==========================================================================
     6. Dynamic-Island Toast & Clipboard Copy
     ========================================================================== */

  let toastTimer = null;
  function showToast(message) {
    if (typeof document === 'undefined') return;
    const toast = document.getElementById('copy-toast');
    const toastMsg = document.getElementById('toast-message');
    if (!toast) return;

    if (toastMsg) {
      toastMsg.textContent = message;
    }

    toast.classList.add('visible');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('visible');
    }, 2000);
  }

  function copyTextToClipboard(text, successMessage) {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        playPopSound();
        showToast(successMessage || 'Copied to clipboard');
      }).catch(function () {
        fallbackCopyText(text, successMessage);
      });
    } else {
      fallbackCopyText(text, successMessage);
    }
  }

  function fallbackCopyText(text, successMessage) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (successful) {
        playPopSound();
        showToast(successMessage || 'Copied to clipboard');
      } else {
        showToast('Copy failed, please copy manually');
      }
    } catch (err) {
      showToast('Copy failed: ' + err);
    }
  }

  /* ==========================================================================
     7. Client-Side RFC-4180 CSV / TSV Dictionary Compiler
     ========================================================================== */

  function parseCSVRows(text, delimiter) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < text.length && text.charAt(i + 1) === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          row.push(field.trim());
          field = '';
        } else if (ch === '\r') {
          continue;
        } else if (ch === '\n') {
          row.push(field.trim());
          if (row.length > 1 || (row.length === 1 && row[0] !== '')) {
            rows.push(row);
          }
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }
    row.push(field.trim());
    if (row.length > 1 || (row.length === 1 && row[0] !== '')) {
      rows.push(row);
    }
    return rows;
  }

  /**
   * Compiles raw CSV or TSV courier text directly into { d: string[], r: Array }
   */
  function compileCSVToDatabase(csvText) {
    if (!csvText || typeof csvText !== 'string') {
      throw new Error('Empty spreadsheet file.');
    }
    const cleanText = csvText.replace(/^\uFEFF/, '');
    const firstLineEnd = cleanText.indexOf('\n');
    const firstLine = firstLineEnd === -1 ? cleanText : cleanText.slice(0, firstLineEnd);
    const delimiter = (firstLine.split('\t').length > firstLine.split(',').length) ? '\t' : ',';

    const rows = parseCSVRows(cleanText, delimiter);
    if (rows.length < 2) {
      throw new Error('Spreadsheet must include a header row and at least 1 data row.');
    }

    const header = rows[0].map(function (h) {
      return String(h || '').trim().toLowerCase();
    });

    function findCol(candidates) {
      for (let c = 0; c < candidates.length; c++) {
        const idx = header.indexOf(candidates[c]);
        if (idx !== -1) return idx;
      }
      return -1;
    }

    const pinCol = findCol(['pin', 'pincode', 'postal code', 'zip']);
    const dispCol = findCol(['dispatch center', 'dispatch hub', 'dispatch']);
    const origCol = findCol(['origin center', 'origin hub', 'origin']);
    const retCol = findCol(['return center', 'return hub', 'return']);
    const cityCol = findCol(['facility city', 'city', 'district']);
    const stateCol = findCol(['facility state', 'state']);
    const odaCol = findCol(['oda', 'oda flag', 'is_oda', 'remote']);

    if (pinCol === -1) {
      throw new Error('Missing required "Pin" / "Pincode" column in header.');
    }

    const strMap = new Map();
    const dict = [];
    function internStr(val) {
      const s = String(val || '').replace(/\s+/g, ' ').trim() || 'Unspecified';
      let id = strMap.get(s);
      if (id === undefined) {
        id = dict.length;
        dict.push(s);
        strMap.set(s, id);
      }
      return id;
    }

    const pinMap = new Map();
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const rawPin = r[pinCol];
      if (!rawPin) continue;
      const pinInt = parseInt(String(rawPin).replace(/\D/g, ''), 10);
      if (isNaN(pinInt) || pinInt < 100000 || pinInt > 999999) continue;

      const dispStr = dispCol !== -1 ? (r[dispCol] || '') : '';
      const origStr = origCol !== -1 ? (r[origCol] || dispStr) : dispStr;
      const retStr = retCol !== -1 ? (r[retCol] || dispStr) : dispStr;
      let cityStr = cityCol !== -1 ? (r[cityCol] || '') : '';
      let stateStr = stateCol !== -1 ? (r[stateCol] || '') : '';

      if ((!cityStr || !stateStr) && dispStr && dispStr.indexOf('(') !== -1) {
        if (!stateStr) stateStr = dispStr.split('(').pop().split(')')[0].trim();
        if (!cityStr) cityStr = dispStr.split('_')[0].trim();
      }

      const rawOda = odaCol !== -1 ? String(r[odaCol] || '').trim().toLowerCase() : '';
      let oda = -1;
      if (rawOda === '1' || rawOda === 'true' || rawOda === 't' || rawOda === 'yes' || rawOda === 'oda') {
        oda = 1;
      } else if (rawOda === '0' || rawOda === 'false' || rawOda === 'f' || rawOda === 'no' || rawOda === 'standard') {
        oda = 0;
      }

      pinMap.set(pinInt, [
        pinInt,
        internStr(dispStr || cityStr),
        internStr(origStr || dispStr || cityStr),
        internStr(retStr || dispStr || cityStr),
        internStr(cityStr),
        internStr(stateStr),
        oda
      ]);
    }

    const records = Array.from(pinMap.values());
    if (records.length === 0) {
      throw new Error('No valid 6-digit pincode rows found.');
    }

    records.sort(function (a, b) {
      return a[0] - b[0];
    });

    return { d: dict, r: records };
  }

  /* ==========================================================================
     8. Defensive Component Bootloader Modules
     ========================================================================== */

  function updateHeaderDatasetCounts(total) {
    if (typeof document === 'undefined') return;
    const countAll = document.getElementById('count-all');
    const brandCount = document.getElementById('brand-record-count');
    if (countAll) countAll.textContent = total.toLocaleString();
    if (brandCount) brandCount.textContent = total.toLocaleString();
  }

  function hydrateDatabase(data) {
    State.db = data;
    const r = data.r;
    const total = r.length;

    const pins = new Uint32Array(total);
    for (let i = 0; i < total; i++) {
      pins[i] = r[i][0];
    }
    State.pins = pins;

    const d = data.d;
    const dLower = new Array(d.length);
    for (let i = 0; i < d.length; i++) {
      dLower[i] = (d[i] || '').toLowerCase();
    }
    State.dLower = dLower;

    const metroMask = new Uint8Array(d.length);
    for (let i = 0; i < d.length; i++) {
      const str = dLower[i];
      for (let k = 0; k < METRO_KEYWORDS.length; k++) {
        if (str.indexOf(METRO_KEYWORDS[k]) !== -1) {
          metroMask[i] = 1;
          break;
        }
      }
    }
    State.metroMask = metroMask;
    State.vocabWords = buildVocabularyIndex(dLower);

    updateHeaderDatasetCounts(total);
    console.log('[DataStore] Hydrated ' + total.toLocaleString() + ' pincodes successfully.');
  }

  /**
   * Module 1: Data Hydration & Store Loader
   */
  function initDataStore() {
    try {
      const customRaw = typeof localStorage !== 'undefined' ? localStorage.getItem('pincode_custom_db') : null;
      if (customRaw) {
        const customDb = JSON.parse(customRaw);
        if (customDb && Array.isArray(customDb.r) && Array.isArray(customDb.d)) {
          hydrateDatabase(customDb);
          return;
        }
      }
    } catch (e) {
      console.warn('[DataStore] localStorage read error:', e);
    }

    if (typeof window !== 'undefined' && window.PINCODE_DB && Array.isArray(window.PINCODE_DB.r) && Array.isArray(window.PINCODE_DB.d)) {
      hydrateDatabase(window.PINCODE_DB);
      return;
    }

    if (typeof fetch === 'function') {
      fetch('data/pincodes.json')
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          if (typeof window !== 'undefined') window.PINCODE_DB = data;
          hydrateDatabase(data);
          performSearch();
        })
        .catch(function (err) {
          console.error('[DataStore] Failed to fetch data/pincodes.json:', err);
          const statsMatchBadge = typeof document !== 'undefined' ? document.getElementById('stats-match-badge') : null;
          if (statsMatchBadge) statsMatchBadge.textContent = 'Database loading error';
        });
    }
  }

  /**
   * Module 2: Search Engine Core Initialization
   */
  function initSearchEngine() {
    if (!State.db) {
      console.warn('[SearchEngine] Database not yet loaded; waiting for hydration.');
      return;
    }
    const result = getAllFiltered(State.activeFilter);
    State.currentMatches = result.matches;
    State.totalMatchesCount = result.total;
  }

  /**
   * Shared helper: Programmatically apply a 6-digit pincode (used by Nearest Rescue & Smart Paste)
   */
  function applyQuickPincodeSearch(pinStr) {
    if (typeof document === 'undefined') return;
    const searchInput = document.getElementById('search-input');
    const btnClearSearch = document.getElementById('btn-clear-search');

    State.currentQuery = pinStr;
    if (searchInput) {
      searchInput.value = pinStr;
      searchInput.blur();
    }
    if (btnClearSearch) {
      btnClearSearch.style.display = pinStr ? 'flex' : 'none';
    }
    setActiveFilter('all', true);
    performSearch();
    if (State.currentMatches.length > 0) {
      playStatusVerdictSound(State.currentMatches[0][6] === 1);
      saveRecentSearch(pinStr);
    } else {
      playStatusVerdictSound(true);
    }
  }

  /**
   * Module 3: Search UI, Input, Rescue Chips & Desktop Hotkeys
   */
  function initSearchUI() {
    if (typeof document === 'undefined') return;
    const searchInput = document.getElementById('search-input');
    const btnClearSearch = document.getElementById('btn-clear-search');
    const btnPasteSearch = document.getElementById('btn-paste-search');
    const btnResetEmpty = document.getElementById('btn-empty-reset');
    const rescueList = document.getElementById('nearest-rescue-list');

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        const val = e.target.value;
        State.currentQuery = val;
        const trimmed = val.trim();

        if (btnClearSearch) {
          btnClearSearch.style.display = val.length > 0 ? 'flex' : 'none';
        }

        if (/^\d{6}$/.test(trimmed)) {
          if (State.searchDebounceTimer) clearTimeout(State.searchDebounceTimer);
          searchInput.blur();
          performSearch();
          if (State.currentMatches.length > 0) {
            playStatusVerdictSound(State.currentMatches[0][6] === 1);
            saveRecentSearch(trimmed);
          } else {
            playStatusVerdictSound(true);
          }
          return;
        }

        const debounceMs = /^\d+$/.test(trimmed) ? 5 : 25;
        if (State.searchDebounceTimer) clearTimeout(State.searchDebounceTimer);
        State.searchDebounceTimer = setTimeout(function () {
          performSearch();
        }, debounceMs);
      });

      searchInput.addEventListener('paste', function (e) {
        const clip = e.clipboardData || (typeof window !== 'undefined' ? window.clipboardData : null);
        const pasted = clip ? clip.getData('text') : '';
        if (pasted) {
          const extracted = extractPincodeFromText(pasted);
          if (extracted && extracted !== pasted.trim()) {
            e.preventDefault();
            applyQuickPincodeSearch(extracted);
            showToast('Extracted Pincode: ' + formatChunkedPin(extracted));
          }
        }
      });

      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          searchInput.blur();
          if (State.currentQuery && State.currentQuery.trim()) {
            saveRecentSearch(State.currentQuery.trim());
          }
          performSearch();
          if (State.currentMatches.length > 0) {
            playStatusVerdictSound(State.currentMatches[0][6] === 1);
          } else if (/^\d{6}$/.test(State.currentQuery.trim())) {
            playStatusVerdictSound(true);
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          searchInput.value = '';
          State.currentQuery = '';
          if (btnClearSearch) btnClearSearch.style.display = 'none';
          performSearch();
        }
      });

      if (btnPasteSearch) {
        btnPasteSearch.addEventListener('click', function () {
          playKeyClick();
          handleSmartPaste();
        });
      }

      if (btnClearSearch) {
        btnClearSearch.addEventListener('click', function () {
          playKeyClick();
          searchInput.value = '';
          State.currentQuery = '';
          btnClearSearch.style.display = 'none';
          if (State.keyboardMode === 'text') searchInput.focus();
          performSearch();
        });
      }

      if (btnResetEmpty) {
        btnResetEmpty.addEventListener('click', function () {
          playKeyClick();
          searchInput.value = '';
          State.currentQuery = '';
          if (btnClearSearch) btnClearSearch.style.display = 'none';
          setActiveFilter('all');
          if (State.keyboardMode === 'text') searchInput.focus();
        });
      }

      if (rescueList) {
        rescueList.addEventListener('click', function (e) {
          const chip = e.target.closest ? e.target.closest('.rescue-chip') : null;
          if (!chip) return;
          const pin = chip.getAttribute('data-pin');
          if (!pin) return;
          playKeyClick();
          applyQuickPincodeSearch(pin);
        });
      }

      // Desktop Capture-Phase Global Shortcuts (/ or Ctrl+K to focus, Esc to clear)
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('keydown', function (e) {
          const modal = document.getElementById('updater-modal');
          if (modal && modal.style.display === 'flex') {
            if (e.key === 'Escape') {
              modal.style.display = 'none';
            }
            return;
          }

          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            e.stopPropagation();
            searchInput.focus();
            searchInput.select();
            return;
          }

          const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
          if (e.key === '/' && tag !== 'input' && tag !== 'textarea') {
            e.preventDefault();
            searchInput.focus();
            searchInput.select();
          }
        }, true);
      }
    } else {
      console.error('[DOM Error] Required element #search-input not found.');
    }
  }

  /**
   * Module 4: Filter Chips Controller
   */
  function initFilterChips() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    const chips = document.querySelectorAll('.filter-chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        const filterType = chip.getAttribute('data-filter') || 'all';
        setActiveFilter(filterType);
        playKeyClick();
      });
    });
  }

  function setActiveFilter(filterType, skipSearch) {
    State.activeFilter = filterType;
    if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
      const chips = document.querySelectorAll('.filter-chip');
      chips.forEach(function (chip) {
        if (chip.getAttribute('data-filter') === filterType) {
          chip.classList.add('active');
        } else {
          chip.classList.remove('active');
        }
      });
    }
    if (!skipSearch) {
      performSearch();
    }
  }

  /**
   * Module 5: Web Audio Micro-Haptics Pre-Warm, Sound Toggle & Dual-Theme Engine
   */
  function initAudioHaptics() {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const unlockAudio = function () {
      getAudioContext();
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
  }

  function initSoundToggle() {
    if (typeof document === 'undefined') return;
    const btn = document.getElementById('btn-toggle-sound');
    const iconOn = document.getElementById('sound-icon-on');
    const iconOff = document.getElementById('sound-icon-off');
    if (!btn) return;

    function updateUI() {
      if (State.isMuted) {
        btn.className = 'btn-header-icon sound-muted';
        if (iconOn) iconOn.style.display = 'none';
        if (iconOff) iconOff.style.display = 'block';
        btn.setAttribute('title', 'Audio Muted: Tap to enable sound & haptics');
      } else {
        btn.className = 'btn-header-icon sound-active';
        if (iconOn) iconOn.style.display = 'block';
        if (iconOff) iconOff.style.display = 'none';
        btn.setAttribute('title', 'Audio Active: Tap to mute');
      }
    }

    btn.addEventListener('click', function () {
      State.isMuted = !State.isMuted;
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('pincode_audio_muted', State.isMuted ? '1' : '0');
        }
      } catch (e) {}
      updateUI();
      if (!State.isMuted) {
        playKeyClick();
        showToast('Audio & haptics enabled');
      } else {
        showToast('Audio & haptics muted');
      }
    });

    updateUI();
  }

  function initThemeToggle() {
    if (typeof document === 'undefined') return;
    const btn = document.getElementById('btn-toggle-theme');
    const iconSun = document.getElementById('theme-icon-sun');
    const iconMoon = document.getElementById('theme-icon-moon');
    const metaTheme = document.getElementById('meta-theme-color');

    function applyTheme(themeName) {
      const target = (themeName === 'daylight') ? 'daylight' : 'amoled';
      State.theme = target;
      if (document.documentElement && typeof document.documentElement.setAttribute === 'function') {
        document.documentElement.setAttribute('data-theme', target);
      }
      if (metaTheme) {
        metaTheme.setAttribute('content', target === 'daylight' ? '#f8fafc' : '#000000');
      }
      if (iconSun && iconMoon) {
        iconSun.style.display = target === 'daylight' ? 'none' : 'block';
        iconMoon.style.display = target === 'daylight' ? 'block' : 'none';
      }
      if (btn) {
        btn.setAttribute('title', target === 'daylight' ? 'Daylight Mode Active (Tap for AMOLED)' : 'AMOLED Black Active (Tap for Daylight)');
      }
    }

    if (btn) {
      btn.addEventListener('click', function () {
        const nextTheme = State.theme === 'daylight' ? 'amoled' : 'daylight';
        applyTheme(nextTheme);
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('pincode_theme_v2', nextTheme);
          }
        } catch (e) {}
        playKeyClick();
        showToast(nextTheme === 'daylight' ? 'High-Contrast Daylight Mode' : 'AMOLED Obsidian Mode');
      });
    }

    applyTheme(State.theme);
  }

  /**
   * Module 6: Clipboard & 1-Tap Whole-Card Delegation
   */
  function initClipboard() {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('results-container');
    if (!container) return;

    container.addEventListener('click', function (e) {
      const card = e.target.closest ? e.target.closest('.pincode-card') : null;
      if (!card) return;

      const index = parseInt(card.getAttribute('data-index'), 10);
      if (isNaN(index) || !State.currentMatches[index]) return;

      const row = State.currentMatches[index];
      const rec = resolveRecord(row);
      if (!rec) return;

      const payload = formatCopyPayload(rec);
      copyTextToClipboard(payload, 'Copied ' + formatChunkedPin(rec.pincode) + ' details');
    });

    container.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest ? e.target.closest('.pincode-card') : null;
        if (card) {
          e.preventDefault();
          card.click();
        }
      }
    });
  }

  /**
   * Dynamically synchronizes #main-content padding with #bottom-control-console height
   */
  function syncConsolePadding() {
    if (typeof document === 'undefined') return;
    const consoleEl = document.getElementById('bottom-control-console');
    const mainEl = document.getElementById('main-content');
    if (!consoleEl || !mainEl || typeof consoleEl.getBoundingClientRect !== 'function') return;
    const rect = consoleEl.getBoundingClientRect();
    const h = Math.round(rect.height);
    if (h > 0) {
      mainEl.style.paddingBottom = (h + 20) + 'px';
    }
  }

  /**
   * Module 7: Touch Ergonomics, Load More & Infinite Scroll
   */
  function initTouchAndScroll() {
    if (typeof document === 'undefined') return;
    const btnLoadMore = document.getElementById('btn-load-more');
    if (btnLoadMore) {
      btnLoadMore.addEventListener('click', function () {
        playKeyClick();
        renderResults(true);
      });
    }

    const sentinel = document.getElementById('scroll-sentinel');
    if (sentinel && typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          if (State.renderedCount < State.totalMatchesCount) {
            renderResults(true);
          }
        }
      }, {
        rootMargin: '250px'
      });
      observer.observe(sentinel);
    }

    syncConsolePadding();
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', syncConsolePadding, { passive: true });
      window.addEventListener('orientationchange', function () {
        setTimeout(syncConsolePadding, 100);
      }, { passive: true });
    }
  }

  /**
   * Module 8: In-Browser CSV/TSV & JSON Database Updater Controller
   */
  function initExcelUpdater() {
    if (typeof document === 'undefined') return;
    const btnOpen = document.getElementById('btn-excel-updater');
    const modal = document.getElementById('updater-modal');
    const btnClose = document.getElementById('btn-close-updater');
    const btnDismiss = document.getElementById('btn-dismiss-updater');
    const backdrop = document.getElementById('updater-backdrop');
    const btnRestore = document.getElementById('btn-restore-bundled');
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('excel-file-input');
    const statusDiv = document.getElementById('updater-status');

    if (!btnOpen || !modal) return;

    function openModal() {
      modal.style.display = 'flex';
      playKeyClick();
      if (statusDiv) statusDiv.style.display = 'none';
    }

    function closeModal() {
      modal.style.display = 'none';
    }

    btnOpen.addEventListener('click', openModal);
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnDismiss) btnDismiss.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    function showStatus(html, isError) {
      if (!statusDiv) return;
      statusDiv.innerHTML = html;
      statusDiv.className = isError ? 'updater-status status-error' : 'updater-status status-success';
      statusDiv.style.display = 'block';
    }

    function applyCompiledDb(data, label) {
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem('pincode_custom_db', JSON.stringify(data));
        } catch (storageErr) {
          console.warn('[Updater] Dataset loaded in memory; localStorage quota exceeded:', storageErr);
        }
      }
      hydrateDatabase(data);
      performSearch();
      showStatus('Loaded ' + data.r.length.toLocaleString() + ' pincodes from ' + escapeHTML(label) + '!', false);
      showToast('Updated database (' + data.r.length.toLocaleString() + ' pins)');
      playPopSound();
    }

    function processFile(file) {
      if (!file) return;
      const name = file.name.toLowerCase();

      if (name.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = function (e) {
          try {
            const data = JSON.parse(e.target.result);
            if (data && Array.isArray(data.r) && Array.isArray(data.d)) {
              applyCompiledDb(data, file.name);
            } else {
              showStatus('Invalid JSON schema: Expected { d: string[], r: array[] }.', true);
            }
          } catch (err) {
            showStatus('JSON parsing error: ' + escapeHTML(err.message), true);
          }
        };
        reader.readAsText(file);
        return;
      }

      if (name.endsWith('.csv') || name.endsWith('.tsv') || name.endsWith('.txt')) {
        // Inspect first 4 bytes in case an .xlsx file was disguised as .csv
        const headSlice = file.slice(0, 4);
        const headReader = new FileReader();
        headReader.onload = function (he) {
          const bytes = new Uint8Array(he.target.result);
          if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04) {
            showStatus(
              '<strong>Compressed Excel (.xlsx disguised as .csv) detected:</strong><br>' +
              'Export this sheet as CSV UTF-8 in Excel for instant mobile upload, or drop it onto <code>UPDATE_EXCEL.bat</code> on Windows.',
              true
            );
            return;
          }
          const textReader = new FileReader();
          textReader.onload = function (te) {
            try {
              const compiled = compileCSVToDatabase(te.target.result);
              applyCompiledDb(compiled, file.name);
            } catch (compileErr) {
              showStatus('CSV compilation failed: ' + escapeHTML(compileErr.message), true);
            }
          };
          textReader.readAsText(file);
        };
        headReader.readAsArrayBuffer(headSlice);
        return;
      }

      if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
        showStatus(
          '<strong>Binary Excel Workbook Detected:</strong> ' + escapeHTML(file.name) + '<br>' +
          'Save as <code>.csv</code> to import directly inside your mobile browser, or drag &amp; drop onto <code>UPDATE_EXCEL.bat</code> on PC.',
          false
        );
        return;
      }

      showStatus('Unsupported format. Select a .csv, .tsv, .json, or .xlsx file.', true);
    }

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) {
          processFile(fileInput.files[0]);
        }
      });
    }

    if (dropZone) {
      ['dragenter', 'dragover'].forEach(function (eventName) {
        dropZone.addEventListener(eventName, function (e) {
          e.preventDefault();
          e.stopPropagation();
          dropZone.classList.add('drag-active');
        }, false);
      });

      ['dragleave', 'drop'].forEach(function (eventName) {
        dropZone.addEventListener(eventName, function (e) {
          e.preventDefault();
          e.stopPropagation();
          dropZone.classList.remove('drag-active');
        }, false);
      });

      dropZone.addEventListener('drop', function (e) {
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files[0]) {
          processFile(dt.files[0]);
        }
      }, false);
    }

    if (btnRestore) {
      btnRestore.addEventListener('click', function () {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('pincode_custom_db');
        }
        initDataStore();
        performSearch();
        closeModal();
        playPopSound();
        showToast('Restored default database');
      });
    }
  }

  /**
   * Module 9: PWA Service Worker Registration
   */
  function initServiceWorker() {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js')
          .then(function (reg) {
            console.log('[PWA] Service Worker registered with scope:', reg.scope);
          })
          .catch(function (err) {
            console.warn('[PWA] Service Worker registration failed:', err);
          });
      });
    }
  }

  /**
   * Detects desktop fine-pointer workspace vs touch smartphone
   */
  function isDesktopEnvironment() {
    if (typeof window === 'undefined') return false;
    const wide = window.innerWidth >= 768;
    const finePointer = (typeof window.matchMedia === 'function')
      ? window.matchMedia('(pointer: fine)').matches
      : true;
    return wide && finePointer;
  }

  /**
   * Module 10: On-Screen POS Mobile Numeric Keypad Controller
   */
  function initNumberPad() {
    if (typeof document === 'undefined') return;
    const btnToggle = document.getElementById('btn-toggle-numpad');
    const numpad = document.getElementById('quick-numpad');
    const btnClose = document.getElementById('btn-close-numpad');
    const searchInput = document.getElementById('search-input');
    const mainContent = document.getElementById('main-content');
    if (!numpad || !searchInput) return;

    function toggleNumpad(show, silent) {
      const isVisible = !numpad.classList.contains('numpad-minimized') && numpad.style.display !== 'none';
      const target = (typeof show === 'boolean') ? show : !isVisible;

      if (target) {
        numpad.classList.remove('numpad-minimized');
        numpad.style.display = 'block';
        if (mainContent) mainContent.classList.remove('numpad-collapsed');
        if (btnToggle) btnToggle.classList.add('active');
      } else {
        numpad.classList.add('numpad-minimized');
        numpad.style.display = 'none';
        if (mainContent) mainContent.classList.add('numpad-collapsed');
        if (btnToggle) btnToggle.classList.remove('active');
      }

      setTimeout(syncConsolePadding, 40);
      if (!silent) playKeyClick();
    }

    if (btnToggle) {
      btnToggle.addEventListener('click', function () {
        toggleNumpad();
      });
    }

    if (btnClose) {
      btnClose.addEventListener('click', function () {
        toggleNumpad(false);
      });
    }

    searchInput.addEventListener('click', function () {
      if (State.keyboardMode === 'numeric' && !isDesktopEnvironment()) {
        if (numpad.classList.contains('numpad-minimized') || numpad.style.display === 'none') {
          toggleNumpad(true);
        }
      }
    });

    searchInput.addEventListener('focus', function () {
      if (State.keyboardMode === 'numeric') {
        if (isDesktopEnvironment()) {
          searchInput.setAttribute('inputmode', 'search');
        } else {
          searchInput.setAttribute('inputmode', 'none');
          if (numpad.classList.contains('numpad-minimized') || numpad.style.display === 'none') {
            toggleNumpad(true, true);
          }
        }
      }
    });

    // Interactive POS Keypad Delegation ([C | 0 | Backspace])
    numpad.addEventListener('click', function (e) {
      const keyBtn = e.target.closest ? e.target.closest('.num-key') : null;
      if (!keyBtn) return;
      const keyAction = keyBtn.getAttribute('data-key');
      playKeyClick();

      if (keyAction === 'clear') {
        searchInput.value = '';
        State.currentQuery = '';
        const btnClear = document.getElementById('btn-clear-search');
        if (btnClear) btnClear.style.display = 'none';
        performSearch();
        return;
      }

      if (keyAction === 'backspace') {
        searchInput.value = searchInput.value.slice(0, -1);
        State.currentQuery = searchInput.value;
        const btnClear = document.getElementById('btn-clear-search');
        if (btnClear) btnClear.style.display = searchInput.value ? 'flex' : 'none';
        performSearch();
        return;
      }

      if (keyAction === 'enter') {
        if (searchInput.value.trim()) saveRecentSearch(searchInput.value.trim());
        performSearch();
        if (State.currentMatches.length > 0) {
          playStatusVerdictSound(State.currentMatches[0][6] === 1);
        }
        return;
      }

      if (/^\d$/.test(keyAction)) {
        // POS Auto-Overwrite: if 6 digits were already entered or text is present, start fresh pincode immediately
        if (!/^\d*$/.test(searchInput.value) || searchInput.value.length >= 6) {
          searchInput.value = keyAction;
        } else {
          searchInput.value += keyAction;
        }
        State.currentQuery = searchInput.value;
        const btnClear = document.getElementById('btn-clear-search');
        if (btnClear) btnClear.style.display = 'flex';
        performSearch();

        if (searchInput.value.length === 6) {
          if (State.currentMatches.length > 0) {
            playStatusVerdictSound(State.currentMatches[0][6] === 1);
            saveRecentSearch(searchInput.value);
          } else {
            playStatusVerdictSound(true);
          }
        }
      }
    });

    // Mobile default: open POS keypad immediately; Desktop default: minimized for hardware typing
    toggleNumpad(!isDesktopEnvironment(), true);
  }

  /**
   * Module 11: Mobile Keyboard Mode Switcher (123 Pin vs ABC City)
   */
  function initInputModeSwitcher() {
    if (typeof document === 'undefined') return;
    const btnMode = document.getElementById('btn-input-mode');
    const searchInput = document.getElementById('search-input');
    const numpad = document.getElementById('quick-numpad');
    const mainContent = document.getElementById('main-content');
    const btnToggleNumpad = document.getElementById('btn-toggle-numpad');
    if (!btnMode || !searchInput) return;

    function setKeyboardMode(mode, silent) {
      State.keyboardMode = mode;
      const isNum = (mode === 'numeric');

      if (isNum) {
        searchInput.setAttribute('inputmode', isDesktopEnvironment() ? 'search' : 'none');
        searchInput.setAttribute('placeholder', isDesktopEnvironment() ? 'Pincode, City, or Hub (Press /)' : '6-digit Pincode...');
        if (searchInput.classList) searchInput.classList.add('mode-numeric-input');
        btnMode.className = 'btn-input-mode mode-numeric';
        btnMode.innerHTML = '<span class="mode-label">123</span>';
        btnMode.setAttribute('title', 'Number Mode: Tap to switch to ABC City Mode');

        if (!isDesktopEnvironment()) {
          if (numpad) {
            numpad.classList.remove('numpad-minimized');
            numpad.style.display = 'block';
          }
          if (mainContent) mainContent.classList.remove('numpad-collapsed');
          if (btnToggleNumpad) btnToggleNumpad.classList.add('active');
          searchInput.blur();
        }
      } else {
        if (numpad) {
          numpad.classList.add('numpad-minimized');
          numpad.style.display = 'none';
        }
        if (mainContent) mainContent.classList.add('numpad-collapsed');
        if (btnToggleNumpad) btnToggleNumpad.classList.remove('active');

        searchInput.setAttribute('inputmode', 'text');
        searchInput.setAttribute('placeholder', 'Search City or Hub (e.g. Bengaluru, Surat)...');
        if (searchInput.classList) searchInput.classList.remove('mode-numeric-input');
        btnMode.className = 'btn-input-mode mode-text';
        btnMode.innerHTML = '<span class="mode-label">ABC</span>';
        btnMode.setAttribute('title', 'City Mode: Tap to switch to 123 Pincode Mode');

        setTimeout(function () {
          searchInput.focus();
        }, 40);
      }

      setTimeout(syncConsolePadding, 40);
      if (!silent) playKeyClick();
    }

    btnMode.addEventListener('click', function (e) {
      e.preventDefault();
      const nextMode = (State.keyboardMode === 'numeric') ? 'text' : 'numeric';
      setKeyboardMode(nextMode);
    });

    setKeyboardMode('numeric', true);
  }

  /* ==========================================================================
     Recent Searches & Smart Paste Module
     ========================================================================== */

  const RECENT_STORAGE_KEY = 'pincode_recent_searches_v1';
  const MAX_RECENT_SEARCHES = 8;

  function loadRecentSearches() {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(RECENT_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveRecentSearch(query) {
    if (!query || typeof query !== 'string') return;
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    let recent = loadRecentSearches();
    recent = recent.filter(function (item) {
      return item.query.toLowerCase() !== cleanQuery.toLowerCase();
    });

    let cityLabel = '';
    let isOda = false;

    if (/^\d{6}$/.test(cleanQuery) && State.db && State.pins) {
      const pinInt = parseInt(cleanQuery, 10);
      const idx = lowerBound(State.pins, pinInt);
      if (idx < State.pins.length && State.pins[idx] === pinInt) {
        const row = State.db.r[idx];
        cityLabel = State.db.d[row[4]] || '';
        isOda = row[6] === 1;
      }
    }

    recent.unshift({
      query: cleanQuery,
      city: cityLabel,
      oda: isOda,
      isPin: /^\d{6}$/.test(cleanQuery)
    });

    if (recent.length > MAX_RECENT_SEARCHES) {
      recent = recent.slice(0, MAX_RECENT_SEARCHES);
    }

    State.recentSearches = recent;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recent));
      }
    } catch (e) {}

    renderRecentSearches();
  }

  function clearRecentSearches() {
    State.recentSearches = [];
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(RECENT_STORAGE_KEY);
      }
    } catch (e) {}
    renderRecentSearches();
  }

  function renderRecentSearches() {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('recent-searches-container');
    const chipsList = document.getElementById('recent-chips-list');
    if (!container || !chipsList) return;

    const recent = State.recentSearches && State.recentSearches.length > 0
      ? State.recentSearches
      : loadRecentSearches();
    State.recentSearches = recent;

    if (!recent || recent.length === 0) {
      container.style.display = 'none';
      chipsList.innerHTML = '';
      setTimeout(syncConsolePadding, 30);
      return;
    }

    container.style.display = 'flex';
    chipsList.innerHTML = recent.map(function (item) {
      const dotClass = item.oda ? 'chip-dot-oda' : 'chip-dot-std';
      const dotHtml = item.isPin ? ('<span class="chip-status-dot ' + dotClass + '" aria-hidden="true"></span>') : '';
      const displayQuery = item.isPin ? formatChunkedPin(item.query) : item.query;
      const cityHtml = item.city ? ('<span class="chip-city">&bull; ' + escapeHTML(item.city) + '</span>') : '';
      return (
        '<button type="button" class="recent-chip" data-query="' + escapeHTML(item.query) + '" aria-label="Search ' + escapeHTML(item.query) + '">' +
          dotHtml +
          '<span class="chip-pin">' + escapeHTML(displayQuery) + '</span>' +
          cityHtml +
        '</button>'
      );
    }).join('');

    setTimeout(syncConsolePadding, 30);
  }

  function handleSmartPaste() {
    if (typeof navigator === 'undefined' || !navigator.clipboard || !navigator.clipboard.readText) {
      showToast('Clipboard blocked — paste directly in box');
      return;
    }
    navigator.clipboard.readText().then(function (text) {
      if (!text || !text.trim()) {
        showToast('Clipboard is empty');
        return;
      }
      const cleanText = text.trim();
      const extractedPin = extractPincodeFromText(cleanText);
      const searchInput = document.getElementById('search-input');
      const btnClearSearch = document.getElementById('btn-clear-search');

      if (extractedPin) {
        applyQuickPincodeSearch(extractedPin);
        showToast('Extracted Pincode: ' + formatChunkedPin(extractedPin));
      } else {
        if (searchInput) {
          searchInput.value = cleanText;
          State.currentQuery = cleanText;
          searchInput.blur();
        }
        if (State.keyboardMode === 'numeric' && /[a-zA-Z]/.test(cleanText)) {
          const btnMode = document.getElementById('btn-input-mode');
          State.keyboardMode = 'text';
          if (searchInput) {
            searchInput.setAttribute('inputmode', 'text');
            searchInput.setAttribute('placeholder', 'Search City or Hub (e.g. Bengaluru, Surat)...');
            if (searchInput.classList) searchInput.classList.remove('mode-numeric-input');
          }
          if (btnMode) {
            btnMode.className = 'btn-input-mode mode-text';
            btnMode.innerHTML = '<span class="mode-label">ABC</span>';
          }
        }
        if (btnClearSearch) btnClearSearch.style.display = 'flex';
        playPopSound();
        showToast('Pasted: ' + (cleanText.length > 24 ? cleanText.slice(0, 21) + '...' : cleanText));
        performSearch();
        saveRecentSearch(cleanText);
      }
    }).catch(function () {
      showToast('Allow clipboard access or paste directly in box');
    });
  }

  function initRecentSearches() {
    if (typeof document === 'undefined') return;
    const chipsList = document.getElementById('recent-chips-list');
    const btnClear = document.getElementById('btn-clear-recent');
    const searchInput = document.getElementById('search-input');
    const btnClearSearch = document.getElementById('btn-clear-search');

    if (chipsList && searchInput) {
      chipsList.addEventListener('click', function (e) {
        const chip = e.target.closest ? e.target.closest('.recent-chip') : null;
        if (!chip) return;
        const q = chip.getAttribute('data-query');
        if (!q) return;

        playKeyClick();
        searchInput.value = q;
        State.currentQuery = q;
        if (btnClearSearch) btnClearSearch.style.display = 'flex';

        if (/^\d+$/.test(q)) {
          if (State.keyboardMode !== 'numeric') {
            const btnMode = document.getElementById('btn-input-mode');
            State.keyboardMode = 'numeric';
            searchInput.setAttribute('inputmode', isDesktopEnvironment() ? 'search' : 'none');
            searchInput.setAttribute('placeholder', '6-digit Pincode...');
            if (searchInput.classList) searchInput.classList.add('mode-numeric-input');
            if (btnMode) {
              btnMode.className = 'btn-input-mode mode-numeric';
              btnMode.innerHTML = '<span class="mode-label">123</span>';
            }
          }
        } else {
          if (State.keyboardMode !== 'text') {
            const btnMode = document.getElementById('btn-input-mode');
            State.keyboardMode = 'text';
            searchInput.setAttribute('inputmode', 'text');
            searchInput.setAttribute('placeholder', 'Search City or Hub (e.g. Bengaluru, Surat)...');
            if (searchInput.classList) searchInput.classList.remove('mode-numeric-input');
            if (btnMode) {
              btnMode.className = 'btn-input-mode mode-text';
              btnMode.innerHTML = '<span class="mode-label">ABC</span>';
            }
          }
        }

        searchInput.blur();
        performSearch();
        if (State.currentMatches.length > 0) {
          playStatusVerdictSound(State.currentMatches[0][6] === 1);
        }
      });
    }

    if (btnClear) {
      btnClear.addEventListener('click', function () {
        playKeyClick();
        clearRecentSearches();
        showToast('Recent searches cleared');
      });
    }

    renderRecentSearches();
  }

  /* ==========================================================================
     9. Master Defensive Component Bootloader Isolation (LESSONS §4.1)
     ========================================================================== */

  function bootloader() {
    const modules = [
      { name: 'Theme Engine (AMOLED / Daylight)', fn: initThemeToggle, critical: false },
      { name: 'Data Store Loader', fn: initDataStore, critical: true },
      { name: 'Search Engine Core', fn: initSearchEngine, critical: true },
      { name: 'Search UI, Rescue & Hotkeys', fn: initSearchUI, critical: true },
      { name: 'Filter Chips Controller', fn: initFilterChips, critical: true },
      { name: 'Web Audio & Haptics Pre-Warm', fn: initAudioHaptics, critical: false },
      { name: 'Sound Toggle Button', fn: initSoundToggle, critical: false },
      { name: 'Clipboard & Whole-Card Delegation', fn: initClipboard, critical: true },
      { name: 'Touch Ergonomics & Infinite Scroll', fn: initTouchAndScroll, critical: false },
      { name: 'On-Screen POS Numeric Keypad', fn: initNumberPad, critical: false },
      { name: 'Input Mode Switcher (123 / ABC)', fn: initInputModeSwitcher, critical: false },
      { name: 'Recent Searches & Smart Paste', fn: initRecentSearches, critical: false },
      { name: 'Client-Side CSV / JSON Updater', fn: initExcelUpdater, critical: false },
      { name: 'PWA Service Worker Registration', fn: initServiceWorker, critical: false }
    ];

    let hasCriticalFailure = false;

    modules.forEach(function (m) {
      try {
        m.fn();
      } catch (err) {
        console.error('[Bootloader Warning] Error initializing module "' + m.name + '":', err);
        if (m.critical) {
          hasCriticalFailure = true;
        }
      }
    });

    if (!hasCriticalFailure) {
      console.log('[Bootloader] Pincode Radar v' + CURRENT_APP_VERSION + ' online.');
      performSearch();
    } else {
      console.error('[Bootloader] Critical module failure encountered during boot.');
    }
  }

  // Auto-boot if running in browser DOM
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootloader);
    } else {
      bootloader();
    }
  }

  // Public API exported for testing & debugging
  return {
    CURRENT_APP_VERSION: CURRENT_APP_VERSION,
    State: State,
    executeSearch: executeSearch,
    searchPincodePrefix: searchPincodePrefix,
    searchTextQuery: searchTextQuery,
    findNearestPincodes: findNearestPincodes,
    resolveCityAliases: resolveCityAliases,
    compileCSVToDatabase: compileCSVToDatabase,
    resolveRecord: resolveRecord,
    formatCopyPayload: formatCopyPayload,
    performSearch: performSearch,
    extractPincodeFromText: extractPincodeFromText,
    loadRecentSearches: loadRecentSearches,
    saveRecentSearch: saveRecentSearch,
    clearRecentSearches: clearRecentSearches,
    handleSmartPaste: handleSmartPaste,
    bootloader: bootloader
  };
});
