/**
 * ============================================================================
 * ROMAN URDU ISLAMIC LIBRARY — PHONETIC BM25 SEARCH & KWIC ENGINE (v2.0)
 * ============================================================================
 * Features:
 *   - Offline Inverted Index + Okapi BM25 (k1 = 1.2, b = 0.75)
 *   - Roman-Urdu Phonetic Normalizer (wudu/wuzu, masla/mas'ala, hadith/hadees)
 *   - Curated Islamic Synonym Graph + Arabic/Urdu Diacritic Normalization
 *   - Chapter-Grouped Results with Centered KWIC Snippets & Exact Block Jump
 * ============================================================================
 */

(function (global) {
  "use strict";

  const SYNONYM_GROUPS = [
    ["wuzu", "wazu", "wudu", "wuzoo", "ablution"],
    ["masala", "masla", "masail", "ruling", "hukm"],
    ["hadees", "hadith", "ahadees", "hadis", "sunnat", "riwayat"],
    ["namaz", "namaaz", "salah", "salat", "prayer"],
    ["ghusl", "ghusal", "bath", "nahana"],
    ["haiz", "hayz", "mahwari", "menses", "periods"],
    ["nikah", "nikaah", "shadi", "shaadi", "marriage", "byaah"],
    ["talaq", "talaaq", "divorce", "khula"],
    ["gheebat", "ghibat", "chughli", "backbiting"],
    ["libas", "libaas", "kapde", "kapda", "clothing", "dress"],
    ["angoothi", "anguthi", "ring", "zewar", "jewelry"],
    ["khana", "khaana", "food", "dastarkhwan", "taam"],
    ["paani", "pani", "water", "peena"],
    ["luqma", "laqamah", "morsel"],
    ["shohar", "husband", "mard"],
    ["biwi", "aurat", "wife", "dulhan"],
    ["dua", "duaa", "supplication"],
    ["qabar", "qabr", "quboor", "grave", "ziyarat"],
    ["isaal", "esal", "sawab", "fatiha", "niyaz"],
    ["juma", "jumah", "friday"],
    ["roza", "rozah", "fasting", "saum"],
    ["zakat", "zakaat", "charity", "sadqa"],
    ["waalidain", "walidain", "parents", "maa", "baap"],
    ["aulaad", "aulad", "children", "bacha", "bachche"],
    ["jannat", "paradise", "dozakh", "jahannam", "hell"]
  ];

  const SYNONYM_LOOKUP = new Map();
  SYNONYM_GROUPS.forEach((group) => {
    const cleanGroup = group.map((w) => w.toLowerCase());
    cleanGroup.forEach((term) => {
      SYNONYM_LOOKUP.set(term, cleanGroup);
    });
  });

  function escapeHTML(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function normalizeArabicUrdu(str) {
    return String(str || "")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/\u0640/g, "")
      .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
      .replace(/[\u06CC\u0649\u0626]/g, "\u064A")
      .replace(/\u06A9/g, "\u0643")
      .replace(/[\u06C1\u06C2\u0629]/g, "\u0647")
      .replace(/\u0624/g, "\u0648");
  }

  function normalizeRomanPlain(str) {
    if (!str) return "";
    return normalizeArabicUrdu(str)
      .toLowerCase()
      .replace(/['’`\-]/g, "")
      .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function phoneticKey(token) {
    if (!token) return "";
    if (/[\u0600-\u06FF]/.test(token)) {
      return normalizeArabicUrdu(token);
    }
    let s = token.toLowerCase().replace(/['’`\-]/g, "");
    // Collapse classic Roman-Urdu orthographic variations
    s = s
      .replace(/th$/g, "s")
      .replace(/th/g, "t")
      .replace(/dh/g, "d")
      .replace(/ph/g, "f")
      .replace(/kh/g, "k")
      .replace(/gh/g, "g")
      .replace(/sh/g, "s")
      .replace(/ee|ii|ei/g, "i")
      .replace(/oo|uu|ou/g, "u")
      .replace(/aa/g, "a")
      .replace(/z|w/g, (m) => m)
      .replace(/v/g, "w")
      .replace(/q/g, "k")
      .replace(/(.)\1+/g, "$1");
    // Strip internal short vowels for longer words (>3 chars) so masla/masala/mas'ala & ghusl/ghusal align
    if (s.length > 3) {
      s = s[0] + s.slice(1).replace(/[aeiou]/g, "");
    }
    return s;
  }

  function tokenizePlain(str) {
    const clean = normalizeRomanPlain(str);
    if (!clean) return [];
    return clean.split(" ").filter((w) => w.length >= 2);
  }

  class RomanSearchEngine {
    constructor() {
      this.docs = [];
      this.exactIndex = new Map();
      this.phoneticIndex = new Map();
      this.avgDocLen = 1;
      this.built = false;
    }

    build(libraryData) {
      this.docs = [];
      this.exactIndex.clear();
      this.phoneticIndex.clear();
      if (!libraryData || !Array.isArray(libraryData.books)) return;

      let totalLen = 0;

      libraryData.books.forEach((book) => {
        if (!book || !Array.isArray(book.chapters)) return;
        book.chapters.forEach((chapter, chIdx) => {
          const titlePlain = normalizeRomanPlain(chapter.title || "");
          const urduPlain = normalizeRomanPlain(chapter.title_urdu || "");
          const chBlocks = Array.isArray(chapter.blocks) ? chapter.blocks : [];

          // Index title tokens onto first block so title-only matches also appear cleanly
          const titleTokens = tokenizePlain(`${titlePlain} ${urduPlain}`);

          chBlocks.forEach((block, bIdx) => {
            const rawText = block.text || "";
            const rawTextUr = block.text_ur || "";
            const plainText = normalizeRomanPlain(rawText);
            const plainTextUr = normalizeRomanPlain(rawTextUr);
            const blockTokens = tokenizePlain(`${plainText} ${plainTextUr}`);
            const allTokens = bIdx === 0 ? blockTokens.concat(titleTokens) : blockTokens;
            if (allTokens.length === 0) return;

            const docId = this.docs.length;
            const tfExact = new Map();
            const tfPhonetic = new Map();

            allTokens.forEach((tok) => {
              tfExact.set(tok, (tfExact.get(tok) || 0) + 1);
              const pk = phoneticKey(tok);
              if (pk) tfPhonetic.set(pk, (tfPhonetic.get(pk) || 0) + 1);
            });

            this.docs.push({
              docId,
              bookId: book.id,
              bookTitle: book.title,
              bookCode: book.shortCode || book.badge || book.title,
              chapterId: chapter.id,
              chapterIndex: chIdx,
              chapterNumber: chapter.number,
              chapterTitle: chapter.title,
              chapterTitleUr: chapter.title_urdu || "",
              blockId: block.id,
              blockType: block.type,
              blockLabel: block.label || "",
              rawText,
              rawTextUr,
              plainText,
              plainTextUr,
              titlePlain,
              urduPlain,
              docLen: allTokens.length,
              tfExact,
              tfPhonetic
            });

            totalLen += allTokens.length;

            tfExact.forEach((_, tok) => {
              let list = this.exactIndex.get(tok);
              if (!list) {
                list = [];
                this.exactIndex.set(tok, list);
              }
              list.push(docId);
            });

            tfPhonetic.forEach((_, pk) => {
              let list = this.phoneticIndex.get(pk);
              if (!list) {
                list = [];
                this.phoneticIndex.set(pk, list);
              }
              list.push(docId);
            });
          });
        });
      });

      this.avgDocLen = this.docs.length > 0 ? totalLen / this.docs.length : 1;
      this.built = true;
    }

    expandQuery(rawQuery) {
      const tokens = tokenizePlain(rawQuery);
      const terms = [];
      const seen = new Set();

      tokens.forEach((tok) => {
        if (!seen.has(tok)) {
          seen.add(tok);
          terms.push({ word: tok, pk: phoneticKey(tok), weight: 1.0, isSynonym: false });
        }
        const syns = SYNONYM_LOOKUP.get(tok);
        if (syns) {
          syns.forEach((syn) => {
            if (!seen.has(syn)) {
              seen.add(syn);
              terms.push({ word: syn, pk: phoneticKey(syn), weight: 0.78, isSynonym: true });
            }
          });
        }
      });
      return { rawTokens: tokens, terms };
    }

    buildUrduRegexFragment(token) {
      const charMap = {
        "\u0627": "[\u0627\u0622\u0623\u0625\u0671]",
        "\u064A": "[\u064A\u06CC\u0649\u0626]",
        "\u0643": "[\u0643\u06A9]",
        "\u0647": "[\u0647\u06C1\u06C2\u06C3\u0629]",
        "\u0648": "[\u0648\u0624]"
      };
      const AR_DIACRITICS = "[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*";
      const norm = normalizeArabicUrdu(token);
      return Array.from(norm)
        .map((ch) => charMap[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join(AR_DIACRITICS);
    }

    buildKwicSnippet(rawText, highlightTokens) {
      if (!rawText) return "";
      const lower = rawText.toLowerCase();
      let bestPos = -1;

      for (let i = 0; i < highlightTokens.length; i++) {
        const tok = highlightTokens[i];
        if (!tok) continue;
        if (/[\u0600-\u06FF]/.test(tok)) {
          try {
            const m = rawText.match(new RegExp(this.buildUrduRegexFragment(tok)));
            if (m && typeof m.index === "number") {
              bestPos = m.index;
              break;
            }
          } catch (_) {}
        } else {
          const idx = lower.indexOf(tok.toLowerCase());
          if (idx >= 0) {
            bestPos = idx;
            break;
          }
        }
      }

      let start = 0;
      let end = Math.min(rawText.length, 165);
      if (bestPos > 55) {
        start = Math.max(0, bestPos - 60);
        // Snap forward to nearest word boundary
        while (start > 0 && rawText[start - 1] !== " ") start--;
        end = Math.min(rawText.length, start + 170);
      }
      if (end < rawText.length) {
        while (end < rawText.length && rawText[end] !== " ") end++;
      }

      let slice = rawText.slice(start, end).trim();
      if (start > 0) slice = "…" + slice;
      if (end < rawText.length) slice = slice + "…";
      return this.highlightTokensInText(slice, highlightTokens);
    }

    highlightTokensInText(text, highlightTokens) {
      const escaped = escapeHTML(text);
      if (!highlightTokens || highlightTokens.length === 0) return escaped;

      // Expand partial stems to full token boundaries without slicing Arabic ligatures
      const safeTokens = highlightTokens
        .filter((t) => t && t.length >= 2)
        .map((t) => {
          if (/[\u0600-\u06FF]/.test(t)) {
            return this.buildUrduRegexFragment(t);
          }
          return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        });
      if (safeTokens.length === 0) return escaped;

      try {
        const re = new RegExp(`([A-Za-z0-9'\\u0600-\\u06FF]*(?:${safeTokens.join("|")})[A-Za-z0-9'\\u0600-\\u06FF]*)`, "gi");
        return escaped.replace(re, '<mark class="search-match">$1</mark>');
      } catch (e) {
        return escaped;
      }
    }

    search(rawQuery, options = {}) {
      if (!this.built || !rawQuery || rawQuery.trim().length < 2) return [];

      const bookFilter = options.bookId || "all";
      const typeFilter = options.blockType || "all";
      const maxChapters = options.limit || 40;

      const { rawTokens, terms } = this.expandQuery(rawQuery);
      if (terms.length === 0) return [];

      const N = this.docs.length || 1;
      const k1 = 1.2;
      const b = 0.75;
      const scores = new Map();
      const matchedTermsPerDoc = new Map();

      terms.forEach((term) => {
        const exactHits = this.exactIndex.get(term.word) || [];
        const phonHits = term.pk ? (this.phoneticIndex.get(term.pk) || []) : [];

        // Evaluate exact postings with higher boost, phonetic postings as tolerance layer
        const seenDoc = new Set();
        const processPostings = (docList, multiplier, isPhonetic) => {
          const df = docList.length || 1;
          const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
          for (let i = 0; i < docList.length; i++) {
            const docId = docList[i];
            if (isPhonetic && seenDoc.has(docId)) continue;
            seenDoc.add(docId);

            const doc = this.docs[docId];
            if (bookFilter !== "all" && doc.bookId !== bookFilter) continue;
            if (typeFilter !== "all" && doc.blockType !== typeFilter) continue;

            const tf = isPhonetic ? (doc.tfPhonetic.get(term.pk) || 1) : (doc.tfExact.get(term.word) || 1);
            const norm = tf * (k1 + 1) / (tf + k1 * (1 - b + b * (doc.docLen / this.avgDocLen)));
            const pts = idf * norm * term.weight * multiplier;

            scores.set(docId, (scores.get(docId) || 0) + pts);
            if (!matchedTermsPerDoc.has(docId)) matchedTermsPerDoc.set(docId, new Set());
            matchedTermsPerDoc.get(docId).add(term.word);
          }
        };

        if (exactHits.length) processPostings(exactHits, term.isSynonym ? 1.45 : 2.2, false);
        if (phonHits.length) processPostings(phonHits, 0.42, true);
      });

      const phraseNorm = normalizeRomanPlain(rawQuery);
      const isUrduQuery = /[\u0600-\u06FF]/.test(rawQuery);
      const preferUrdu = Boolean(options.preferUrdu);
      // Group matching blocks cleanly by chapter
      const chapterGroups = new Map();

      scores.forEach((baseScore, docId) => {
        const doc = this.docs[docId];
        let finalScore = baseScore;
        if (phraseNorm.length >= 3 && (doc.plainText.includes(phraseNorm) || doc.plainTextUr.includes(phraseNorm))) finalScore += 45;
        if (phraseNorm.length >= 2 && (doc.titlePlain.includes(phraseNorm) || doc.urduPlain.includes(phraseNorm))) finalScore += 28;
        if (doc.blockType === "masala" || doc.blockType === "hadees") finalScore += 2.2;

        const useUrduSnippet = Boolean(doc.rawTextUr && (isUrduQuery || (preferUrdu && doc.rawTextUr.length > 0)));
        const key = `${doc.bookId}::${doc.chapterId}`;
        const hitWords = Array.from(matchedTermsPerDoc.get(docId) || rawTokens);
        const existing = chapterGroups.get(key);
        if (!existing) {
          chapterGroups.set(key, {
            bookId: doc.bookId,
            bookTitle: doc.bookTitle,
            bookCode: doc.bookCode,
            chapterId: doc.chapterId,
            chapterIndex: doc.chapterIndex,
            chapterNumber: doc.chapterNumber,
            chapterTitle: doc.chapterTitle,
            chapterTitleUr: doc.chapterTitleUr,
            useUrduSnippet,
            bestBlockId: doc.blockId,
            bestBlockLabel: doc.blockLabel,
            bestBlockText: useUrduSnippet ? doc.rawTextUr : doc.rawText,
            hitWords,
            bestScore: finalScore,
            matchCount: 1
          });
        } else {
          existing.matchCount += 1;
          if (finalScore > existing.bestScore) {
            existing.bestScore = finalScore;
            existing.useUrduSnippet = useUrduSnippet;
            existing.bestBlockId = doc.blockId;
            existing.bestBlockLabel = doc.blockLabel;
            existing.bestBlockText = useUrduSnippet ? doc.rawTextUr : doc.rawText;
            existing.hitWords = hitWords;
          }
        }
      });

      const grouped = Array.from(chapterGroups.values());
      grouped.forEach((g) => {
        g.compositeScore = g.bestScore + Math.min(g.matchCount - 1, 6) * 2.5;
        const activeTitle = g.useUrduSnippet && g.chapterTitleUr ? g.chapterTitleUr : g.chapterTitle;
        g.titleHtml = this.highlightTokensInText(activeTitle, rawTokens.concat(g.hitWords));
        g.snippetHtml = this.buildKwicSnippet(g.bestBlockText, rawTokens.concat(g.hitWords));
      });

      grouped.sort((a, b) => b.compositeScore - a.compositeScore);
      return grouped.slice(0, maxChapters);
    }
  }

  global.RomanSearchEngine = new RomanSearchEngine();
  global.RomanSearchUtils = {
    normalizeRomanPlain,
    phoneticKey,
    escapeHTML
  };
})(window);
