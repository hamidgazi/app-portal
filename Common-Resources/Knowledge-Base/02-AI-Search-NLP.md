# ⚡ Domain 2: Client-Side AI Search Engines, NLP & Multimodal Spotlight Systems

> **Part of the [Master Engineering Knowledge Base Index](../LESSONS_AND_LEARNINGS.md)** · *Client-side BM25 scoring, Levenshtein fuzzy tolerance, Soundex/Metaphone phonetic transliteration, Spotlight Ctrl+K palettes, and grounded scriptural search.*

---

## 📑 Module Contents

- **[1. In-Memory BM25 Relevance Engine & Morphological Stemming](#1-in-memory-bm25-relevance-engine--morphological-stemming)**
  - [1.1 The Six Fatal Flaws of Traditional Browser Search (`Ctrl+F`)](#11-the-six-fatal-flaws-of-traditional-browser-search-ctrlf)
  - [1.2 Hybrid Dual-Engine Architecture: Pure Offline BM25 + Progressive Cloud RAG](#12-hybrid-dual-engine-architecture-pure-offline-bm25--progressive-cloud-rag)
  - [1.3 Morphological Stemming & Levenshtein Dynamic Programming in Pure JS](#13-morphological-stemming--levenshtein-dynamic-programming-in-pure-js)
- **[2. Levenshtein Fuzzy Spelling Tolerance & Dynamic "Did You Mean?" Suggestions](#2-levenshtein-fuzzy-spelling-tolerance--dynamic-did-you-mean-suggestions)**
  - [2.1 Semantic Concept Expansion Graphs](#21-semantic-concept-expansion-graphs)
- **[3. Dual-Layer Phonetic Hashing (Soundex & Metaphone) & Roman Urdu/Hindi Transliteration](#3-dual-layer-phonetic-hashing-soundex--metaphone--roman-urduhindi-transliteration)**
  - [3.1 Dual-Layer Phonetic Normalization (Soundex & Metaphone) & Multilingual Transliteration Expansion](#31-dual-layer-phonetic-normalization-soundex--metaphone--multilingual-transliteration-expansion)
  - [3.2 Dual-Track Neural Retrofitting for Legacy Rule-Based Transliteration Engines](#32-dual-track-neural-retrofitting-for-legacy-rule-based-transliteration-engines)
- **[4. Universal Spotlight Command Palette (Ctrl+K), Voice Input & Acoustic Illuminator](#4-universal-spotlight-command-palette-ctrlk-voice-input--acoustic-illuminator)**
  - [4.1 Universal Command Palette UX & Acoustic Illuminator](#41-universal-command-palette-ux--acoustic-illuminator)
  - [4.2 The Chrome Omnibox `Ctrl+K` Hijack & Selector Comma Trap](#42-the-chrome-omnibox-ctrlk-hijack--selector-comma-trap)
  - [4.3 In-Modal Interactive Help & Search Query Cheatsheet Architecture](#43-in-modal-interactive-help--search-query-cheatsheet-architecture)
  - [4.4 Browser-Native Web Speech Controller & Detached Method Invocation Resilience](#44-browser-native-web-speech-controller--detached-method-invocation-resilience)
- **[5. Federated Workspace Omnisearch, Raycast Action Studio & Safe Math Evaluator](#5-federated-workspace-omnisearch-raycast-action-studio--safe-math-evaluator)**
  - [5.1 Antigravity Universal AI Search v3.0: Omnisearch, Action Studio & Safe Math Evaluator](#51-antigravity-universal-ai-search-v30-omnisearch-action-studio--safe-math-evaluator)
- **[6. High-Density Scriptural Search Studios, Token Boundary Highlighting & Bi-Directional Discovery](#6-high-density-scriptural-search-studios-token-boundary-highlighting--bi-directional-discovery)**
  - [6.1 Zero-CORS Client-Side Global AI Search Engine with Cross-Part Deep Linking](#61-zero-cors-client-side-global-ai-search-engine-with-cross-part-deep-linking)
  - [6.2 Sub-15ms Mobile Hadith Search Architecture & Zero-CORS Chunk Partitioning](#62-sub-15ms-mobile-hadith-search-architecture--zero-cors-chunk-partitioning)
  - [6.3 The Arabic Diacritic/Urdu Orthography Search Mismatch & Zero-Latency Modal Bootstrapping](#63-the-arabic-diacriticurdu-orthography-search-mismatch--zero-latency-modal-bootstrapping)
  - [6.4 Two-Tier Hybrid Architecture: Client-Side BM25 + Serverless Gemini RAG for Scriptural Corpora](#64-two-tier-hybrid-architecture-client-side-bm25--serverless-gemini-rag-for-scriptural-corpora)
  - [6.5 Full 6,236 Scriptural Translation Indexing & Dual-Hook Hydration Pattern](#65-full-6236-scriptural-translation-indexing--dual-hook-hydration-pattern)
  - [6.6 Paradigm Shift: Modal Command Palettes vs Native Full-Page Search Studios in High-Density Scriptural Applications](#66-paradigm-shift-modal-command-palettes-vs-native-full-page-search-studios-in-high-density-scriptural-applications)
  - [6.7 Universal Whole-Word Token Boundary Highlighting & Bi-Directional Search Navigation Architecture](#67-universal-whole-word-token-boundary-highlighting--bi-directional-search-navigation-architecture)
- **[7. Neural Cross-Lingual Transliteration & Corpus-Grounded Search Studios](#7-neural-cross-lingual-transliteration--corpus-grounded-search-studios)**
  - [7.1 Zero-Latency Roman Urdu & English AI Transliteration and Cross-Lingual Search Studio Architecture](#71-zero-latency-roman-urdu--english-ai-transliteration-and-cross-lingual-search-studio-architecture)
  - [7.2 Stop-Word Inversion Defense, Unshift-Priority Indexing & Cross-Lingual Inflection Expansion](#72-stop-word-inversion-defense-unshift-priority-indexing--cross-lingual-inflection-expansion)
  - [7.3 100% Quranic-Grounded Tarjuma Search, Zero Non-Quranic Synonyms, and Sacred Calligraphy Preservation](#73-100-quranic-grounded-tarjuma-search-zero-non-quranic-synonyms-and-sacred-calligraphy-preservation)
  - [7.4 Quranic Transliteration Integrity, Negative Particle Homophone Disambiguation & Whole-Word Token Boundary Precision](#74-quranic-transliteration-integrity-negative-particle-homophone-disambiguation--whole-word-token-boundary-precision)
  - [7.5 Real-Time Corpus-Grounded Verification Engine vs Static Phrase Dictionaries & Exact-Query Smart Pill Priority](#75-real-time-corpus-grounded-verification-engine-vs-static-phrase-dictionaries--exact-query-smart-pill-priority)
  - [7.6 Token-Level Hybrid Transliteration, Mixed-Script Bi-Directional Normalization & Typing Flow Continuation](#76-token-level-hybrid-transliteration-mixed-script-bi-directional-normalization--typing-flow-continuation)

---

## 1. In-Memory BM25 Relevance Engine & Morphological Stemming

### 1.1 The Six Fatal Flaws of Traditional Browser Search (`Ctrl+F`)

- **1. Zero Typo Tolerance**: `Ctrl+F` and JavaScript `.indexOf()` rely strictly on binary substring matching. A single typo (`"delhii"` instead of `"delhi"` or `"kuik"` instead of `"quick"`) yields zero hits, causing total user failure.
- **2. Semantic Invisibility**: Searching for `"food"` completely misses sections discussing `"nutrition"`, `"diet"`, `"calories"`, or `"meals"`.
- **3. Morphological Blindness**: Suffix inflections (`"tracking"`, `"tracked"`, `"tracker"`) fail to match when the user queries the root word `"track"`.
- **4. Unranked Chronological Jumping**: Standard browser search jumps mechanically from top-to-bottom through DOM nodes regardless of importance, forcing the user to skip dozens of irrelevant mentions before finding the primary section.
- **5. Lack of Synthesized Answers**: Users must manually read, parse, and assemble scattered paragraphs to answer basic informational questions.
- **6. Disorienting Visual Feedback**: Tiny yellow scrollbar tick marks provide zero spatial context, and jumping instantly without smooth scrolling or target element pulse disorients the user.

### 1.2 Hybrid Dual-Engine Architecture: Pure Offline BM25 + Progressive Cloud RAG

- **Zero-Dependency Resilience**: The search engine must never require third-party CDNs, external NPM bundles, or mandatory API keys. It runs 100% locally via `file:///` and offline progressive web apps.
- **BM25 Probabilistic Relevance**:
  - Implements the standard Okapi BM25 formula with term frequency ($TF$) and inverse document frequency ($IDF$):
    $$\text{IDF}(q) = \ln\left(1 + \frac{N - n(q) + 0.5}{n(q) + 0.5}\right)$$
    $$\text{Score}(D, Q) = \sum_{q \in Q} \text{IDF}(q) \cdot \frac{f(q, D) \cdot (k_1 + 1)}{f(q, D) + k_1 \cdot \left(1 - b + b \cdot \frac{|D|}{\text{avgdl}}\right)}$$
  - Parameter values: $k_1 = 1.2$, $b = 0.75$.
  - Field boosting: terms detected inside heading elements (`<h1>`-`<h6>`) or card titles receive an automated $3.0\times$ multiplier over body text.
- **Progressive Cloud Enhancement (RAG)**:
  - If a user provides an optional Gemini API key, the top 3 ranked BM25 chunks are passed into Gemini Flash to generate an instant 2-sentence conversational AI Answer Card rendered at the head of the results list.
  - If offline or unconfigured, the engine cleanly degrades to instant local BM25 cards without errors.

### 1.3 Morphological Stemming & Levenshtein Dynamic Programming in Pure JS

- **Suffix Stripping Pipeline**:
  - Suffixes like `-ing`, `-edly`, `-ingly`, `-tion`, `-ness`, `-able`, `-ible`, `-ly`, `-ed`, `-es`, `-er`, `-est`, and `-s` are stripped during indexing.
  - Documents index both the raw term and its morphological stem, allowing `"quickly"` to match searches for `"quick"` and `"tracking"` to match `"track"`.
- **Normalized Levenshtein Distance**:
  - Dynamic programming calculates minimal edit distances:
    $$\text{Similarity}(a, b) = 1.0 - \frac{\text{Levenshtein}(a, b)}{\max(|a|, |b|)}$$
  - Multi-tier thresholds: allow edit distance $\le 1$ for words $\le 4$ chars, $\le 2$ for words $\le 7$ chars, and $\le 3$ for longer terms.
  - Similarity score threshold $\ge 0.58$ catches colloquial misspellings (`"kuik"`, `"delhii"`, `"protien"`) with a gentle 20% score penalty.

---

## 2. Levenshtein Fuzzy Spelling Tolerance & Dynamic "Did You Mean?" Suggestions

### 2.1 Semantic Concept Expansion Graphs

- **Intent Mapping**: Maintain an in-memory graph of synonymous concept clusters:
  - Logistics: `{ courier, parcel, shipment, tracking, delivery, docket, consignment, awb }`
  - Health: `{ food, nutrition, diet, calories, meal, shake, protein, carbs }`
  - Prayer: `{ prayer, namaz, salah, salat, fajr, zuhr, asr, maghrib, isha, tahajjud }`
- **Weight Discounting**: Synonym tokens are injected into query evaluation with a $0.70\times$ multiplier so direct matches always outrank synonymous mentions.

---

## 3. Dual-Layer Phonetic Hashing (Soundex & Metaphone) & Roman Urdu/Hindi Transliteration

### 3.1 Dual-Layer Phonetic Normalization (Soundex & Metaphone) & Multilingual Transliteration Expansion

- **The Homophone & Digraph Mismatch Problem**:
  - Traditional search engines and standard Levenshtein distance fail when phonetic spellings diverge significantly in letter count (e.g., `quick` vs `kuik`, `tracking` vs `traaking`, `Pfister` vs `Fister`).
  - Standard Soundex groups consonants into 6 phonetic digit clusters (`BFPV=1, CGJKQSXZ=2, DT=3, L=4, MN=5, R=6`), which solves European name variations (`Robert` and `Rupert` $\rightarrow$ `R163`), but struggles with English/Urdu digraphs (`qu`, `ck`, `ph`, `th`, `sh`).
  - **The Dual-Engine Architecture**:
    - Pair American Soundex with a normalized Metaphone consonant encoder that handles silent prefixes (`kn-`, `gn-`, `wr-`, `wh-`), converts digraphs (`qu` and `ck` $\rightarrow$ `k`, `ph` $\rightarrow$ `f`, `sh`/`ch` $\rightarrow$ `x`), and drops non-initial vowels.
    - Result: `metaphone('quick')` and `metaphone('kuik')` both produce `'K'`; `metaphone('tracking')` and `metaphone('traaking')` both produce `'TRKNK'`.
- **Colloquial South Asian Roman Transliteration Expansion**:
  - In multilingual user populations, users frequently query using Roman Urdu/Hindi terms (`khana`, `wazan`, `dawa`, `namaz`, `roza`, `khat`).
  - Ingest an offline dictionary mapping colloquial terms to canonical English roots, and integrate this into query expansion (`expandQuery`).
  - Chain synonym lookups on the resolved English roots (e.g., `khana` $\rightarrow$ `food` $\rightarrow$ `nutrition, diet, calories, meal`).
  - This bridges language divides with 0ms latency and 0 cloud API dependencies.

### 3.2 Dual-Track Neural Retrofitting for Legacy Rule-Based Transliteration Engines

- **The Finding**: Legacy rule-based regex and static dictionary transliteration engines (`roman_urdu_engine.py`) suffer catastrophic boundary failures on conjoined Urdu ligatures (e.g. `ابن عمرسے` -> `Ibn 'marase`, `پرقائم` -> `puraqaim`, `کے سوا کوئی معبود نہیں` -> `ke sauan koi m'bod nahi`, `اس کےبندےاور` -> `is kebanadeaor`), while leaking typographical control glyphs (`∞`, `€`, `α`, `؎`).
- **The Solution (Dual-Track Neural Pipeline)**:
  1. **Idempotent Multi-Worker SQLite Journaling**:
     - Implement a dedicated SQLite transaction writer (`short_fatawa_roman` table) with `ON CONFLICT(global_id) DO UPDATE SET`.
     - An asynchronous worker pool utilizing Gemini Flash models (`gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`) with dynamic Master Dictionary injection completes massive corpus batches (e.g., 924 Fatawa records) in under 12 minutes with 0 errors.
  2. **Automated Downstream Deliverables Regeneration**:
     - Feed the verified SQLite neural cache directly into `organize_by_topic.py` to regenerate bilingual master Markdowns, 16 modular topic chapters, and PWA readers (`fatawa_reader.html`).
     - Always execute `node --check` to validate JavaScript blocks in generated HTML before cloud deployment.
  3. **Strict Scriptural Isolation Guarantee**:
     - Isolate Arabic verses and Hadiths prior to neural transliteration and restore them verbatim, preserving sacred scripture and avoiding typographical regressions.

---

## 4. Universal Spotlight Command Palette (Ctrl+K), Voice Input & Acoustic Illuminator

### 4.1 Universal Command Palette UX & Acoustic Illuminator

- **Keyboard Shortcuts**: Globally listen for `Ctrl+K`, `Cmd+K`, and `/` (when not inside form inputs), and `Escape` to close.
- **Acoustic Feedback Compliance (Directive 7)**:
  - Strict zero-music jurisprudence: no songs or background instrumentals.
  - Subtle procedural tactile feedback synthesized directly in Web Audio API (`AudioContext`): 25ms triangle-wave tick for clicks and 60ms sine-wave chime on selection. Zero external audio downloads.
- **Smooth Auto-Scroll & Neon Target Pulse**:
  - Upon selecting a result, dismiss modal and invoke `element.scrollIntoView({ behavior: 'smooth', block: 'center' })`.
  - Apply `@keyframes ai-search-pulse` with an animated cyan neon outline glow (`outline: 3px solid #38bdf8`) that gently fades over 3.2 seconds, instantly guiding the user's eye to the exact answer block.

### 4.2 The Chrome Omnibox `Ctrl+K` Hijack & Selector Comma Trap

- **The Browser Hotkey Stealing Problem**:
  - In Google Chrome, Microsoft Edge, and Firefox, `Ctrl+K` is hardwired to focus the browser's URL omnibox with a Google search prompt (`? `).
  - Registering `window.addEventListener("keydown", handler)` in the standard bubbling phase fails because the browser intercepts the keystroke before the event bubbles, or if the user clicked inside an embedded `<iframe>`.
  - **The Capture Phase Solution**: Always bind the keydown listener in the capture phase (`window.addEventListener("keydown", handler, true)`). In the capture phase, `e.preventDefault()` and `e.stopPropagation()` run before the browser's default omnibox focus mechanism can fire.
  - **Iframe Event Forwarding**: For portals with embedded iframes, attach a capture-phase keydown listener to `iframe.contentWindow` on load so `Ctrl+K` pressed while interacting with the iframe seamlessly opens the host search palette.
- **The CSS Selector Trailing Comma Exception**:
  - Any trailing comma in `element.matches("tag, class, ")` or `document.querySelector("a, ")` throws an immediate `DOMException: '...' is not a valid selector`.
  - If placed inside an auto-crawler, this uncaught exception aborts script execution before UI event listeners are attached, leaving buttons unresponsive and inputs unclickable.
  - **Defensive Array Joining**: Always assemble dynamic selectors via array manipulation:
    ```javascript
    const baseExcludes = ['script', 'style', 'nav', 'footer', '[aria-hidden="true"]'];
    if (customExclude) baseExcludes.push(customExclude.trim().replace(/,\s*$/, ''));
    const selector = baseExcludes.join(', ');
    ```
    And wrap `el.matches` in a `try / catch` fallback to guarantee script bootloaders never crash.

### 4.3 In-Modal Interactive Help & Search Query Cheatsheet Architecture

- **The Self-Discovering Search Palette**:
  - The highest friction in advanced search engines (BM25, regex, fuzzy matching) is user awareness: users rarely read external documentation to learn shortcuts like `Ctrl+K`, `/`, or fuzzy spelling tolerance.
  - **The In-Modal Query Trap Pattern**:
    - Intercept queries matching `?` or `help` directly inside the input handler:
      ```javascript
      if (query === '?' || query.toLowerCase() === 'help') {
        this.renderHelpState();
        return;
      }
      ```
    - Replace the empty state or results list with a high-density, two-column cheatsheet detailing keyboard shortcuts (`Ctrl+K`, `ESC`, `↑`/`↓`, `Enter`) and engine capabilities (Levenshtein typo tolerance, synonym clusters, stemming).
    - Provide a dedicated `❓ Shortcuts & Help` button in the modal footer that programmatically populates `input.value = '?'`, ensuring touch/mouse users can discover features with one tap.

### 4.4 Browser-Native Web Speech Controller & Detached Method Invocation Resilience

- **Zero-Dependency Voice Input via Web Speech API**:
  - Integrate `window.SpeechRecognition || window.webkitSpeechRecognition` defaulting to Indian English (`en-IN`) with graceful degradation when unsupported.
  - Animate an AMOLED recording pulse indicator (`@keyframes ai-search-listening-pulse`) to provide immediate visual feedback.
  - Always hook `close()` to execute `recognition.abort()` defensively to prevent orphaned background audio capture when the user dismisses the modal.
- **The Detached Object Method Pitfall (`Cannot read properties of undefined (reading 'getAll')`)**:
  - When exposing a utility manager (such as `RecentSearches`) with methods like `add(query)` and `getAll()`, consuming code or test suites often extract methods as detached references (`const addFn = AISearch.RecentSearches.add; addFn('query');`).
  - In strict mode (`'use strict'`), calling `addFn()` leaves `this` as `undefined`. Calling `this.getAll()` inside `add()` throws an immediate fatal `TypeError`.
  - **The Solution**: Either explicitly reference the singleton object (`RecentSearches.getAll()`) rather than relying on `this`, or explicitly bind all public methods at initialization:
    ```javascript
    RecentSearches.getAll = RecentSearches.getAll.bind(RecentSearches);
    RecentSearches.add = RecentSearches.add.bind(RecentSearches);
    RecentSearches.clear = RecentSearches.clear.bind(RecentSearches);
    ```

---

## 5. Federated Workspace Omnisearch, Raycast Action Studio & Safe Math Evaluator

### 5.1 Antigravity Universal AI Search v3.0: Omnisearch, Action Studio & Safe Math Evaluator

- **The Omnisearch Scope Challenge**:
  - In a growing workspace with 26+ independent applications and detailed single-page documentation readers, users struggle with search scope friction: searching within the current document (`[This Page]`) vs searching across the full workspace suite (`[All Apps]`).
  - **The Dual-Scope Solution**:
    - Implement a smart scope switcher bar (`.ai-search-scope-bar`) directly beneath the search input with high-contrast pills (`#ai-scope-page`, `#ai-scope-apps`).
    - *Auto-Blend Cross-App Discovery*: When the active scope is `page`, if page hits are low but high-relevance catalog matches exist ($\ge 0.9$ BM25), dynamically render an unobtrusive cross-app section beneath page results with a 1-tap scope switch button.
    - *Zero-CORS Synchronous Federation*: Load `portal_catalog.js` via a regular `<script>` tag. If present, it assigns `window.PORTAL_CATALOG` synchronously, enabling zero-CORS federated search under `file:///` protocols without network latency.
- **Safe Procedural Math Evaluator (Strict Zero-Eval Jurisprudence)**:
  - Allowing inline mathematical calculations (`= 25 * 40 + 10` or `calc: 18% of 2450`) provides extreme utility in productivity dashboards, invoice readers, and prayer timetable planners.
  - *The Security Pitfall*: Naive implementations using `eval()` or `Function("return " + expr)()` expose the application to Remote Code Execution (RCE) and XSS injection vectors.
  - *The Safe Solution*: Build an offline recursive descent parser (`tokenize` $
ightarrow$ `parseExpr` $
ightarrow$ `parseTerm` $
ightarrow$ `parseFactor` $
ightarrow$ `parsePrimary`) supporting `+`, `-`, `*`, `/`, `%`, `^`, parentheses, percentages (`X% of Y`, `X + Y%`), functions (`sqrt`, `round`, `abs`, `floor`, `ceil`), and constants (`pi`, `e`).
  - *Division-by-Zero Safety*: Check `if (!isFinite(rawResult) || isNaN(rawResult)) return null;` to safely suppress math cards on invalid expressions or division by zero, preventing layout glitches.
- **Raycast-Style Action Studio (`>`)**:
  - Shift search mode into system actions whenever the query begins with `>`.
  - Provide built-in actions: `> theme` (Dark/Light/AMOLED toggle), `> copy-url` (canonical page link), `> export-results` (JSON export of search hits), `> clear-history` (LocalStorage purge), `> scroll-top` / `> scroll-bottom`, and `> help`.
  - Filter action commands dynamically via `ActionStudio.matchCommands(query)` with 1-tap whole-container execution.
- **Dynamic Centered Keyword Windowing**:
  - Traditional search engines dump the first 160 characters of a paragraph, which frequently leaves the actual matched term truncated outside the visible card.
  - *The Centered Slicing Pattern*: Locate the first match position of the query token, slice a $\pm 12$-word boundary window around it, wrap matched terms with `<mark class="ai-search-highlight">`, prepend/append boundary ellipses (`...`), and compute an explicit match-source badge (`[Exact]`, `[Phonetic]`, `[Synonym]`, `[Transliterated]`, `[App]`, `[Math]`, `[Command]`).
- **Result Pinning with LocalStorage Persistence**:
  - Bind a `⭐ Pin` button to each result card, persisting selected items into `localStorage` (`antigravity_pinned_searches`).
  - In the empty palette state, render pinned shortcuts in a prominent top ribbon (`.ai-search-pinned-section`) above recent history chips, providing a customized 1-tap application launcher.

---

## 6. High-Density Scriptural Search Studios, Token Boundary Highlighting & Bi-Directional Discovery

### 6.1 Zero-CORS Client-Side Global AI Search Engine with Cross-Part Deep Linking

- **The Local JSON CORS Trap in Modern Browsers**:
  - When opening HTML applications locally via `file:///` protocols in Chromium or Firefox, invoking `fetch("global_search_index.json")` throws an immediate fatal CORS security exception (`Access to fetch at ... from origin 'null' has been blocked`).
  - **The Frozen Global Variable Pattern**: Instead of fetching JSON, compile search datasets into a lightweight JavaScript file (`window.FATAWA_SEARCH_INDEX = [...];`). When included via `<script src="global_search_index.js"></script>`, the data evaluates synchronously with zero CORS friction, zero network latency, and complete air-gapped offline durability.
- **Cross-Part Deep Link Focusing & Glowing Neon Pulse**:
  - In massive corpora split across multiple specialized readers, search results span different files (`fatawa_reader.html#fatwa-100`, `rasail_reader.html#resala-12`).
  - **The Intelligent OnSelect Dispatcher**:
    1. If target item belongs to the *current* reader: programmatically reset topic filters, dynamically increase the virtualized batch count (`renderedCount`) if the target card is beyond the initial slice, invoke `scrollIntoView({ behavior: 'smooth', block: 'center' })`, and apply `.ai-search-target-pulse` with an animated neon glow.
    2. If target item belongs to *another* reader: assign `window.location.href = item.url`. On target page load and `hashchange`, execute the same auto-scroll and pulse routine seamlessly.

### 6.2 Sub-15ms Mobile Hadith Search Architecture & Zero-CORS Chunk Partitioning

- **The Challenge**: Indexing and rendering 7,882 multilingual Hadiths (Arabic Matan, Urdu Nastaliq, and Roman Urdu) on mobile devices without CORS blocking, UI freezing, or slow network dependencies.
- **The Solution**:
  1. **Dual-Layer Hybrid Search Architecture**:
     - *Tier 1 (Instant In-Memory BM25)*: Inverted index Map built in $<800\text{ ms}$ upon startup. Strips Arabic diacritics (harakat), normalizes orthography, and maps South Asian Islamic phonetic clusters (e.g., `wazu` <-> `wudu` <-> `وضو`, `namaz` <-> `salah` <-> `نماز`, `roza` <-> `sawm` <-> `روزہ`). Direct and prefix token lookups return in $<15\text{ ms}$ with zero network requests or API costs.
     - *Tier 2 (Progressive Gemini Cloud Synthesizer)*: An optional "Ask AI" modal that passes the top cited Hadiths as context to Gemini Flash for concise conceptual answers with exact book and Hadith number citations.
  2. **Modular Volume-Chunking & Zero-CORS Packaging**:
     - Splitting large works (e.g. *Mir'at al-Manajih* with 6,294 Hadiths) into volume-level JS chunks (`chunk_{bookId}_{volNo}.js`) assigned to `window.HADITH_CHUNKS` keeps each file at ~1-3 MB, maintaining 60 FPS scrolling and instantaneous viewports.
     - Adding `if (typeof window === 'undefined') { var window = global; }` to all exported JavaScript datasets guarantees seamless dual-environment compatibility with both browser windows and automated Node.js CI test runners (`node --check`).

### 6.3 The Arabic Diacritic/Urdu Orthography Search Mismatch & Zero-Latency Modal Bootstrapping

- **The Sacred Diacritic & Orthographic Mismatch Trap**:
  - In sacred scriptural corpora, Arabic titles and verses carry full classical vocalization (Tashkeel / Harakat / Tatweel: `اَلْـكَهْف`, `مُوْسٰى`, `اَلْبَقَرَة`).
  - Naive substring searches (`s.name_ar.includes(rawQuery)`) fail 100% of the time when users type unvocalized Arabic or Urdu queries (`کہف`, `موسی`, `بقرہ`).
  - The mismatch occurs across four orthographic layers:
    1. *Vocalization & Combining Marks*: Fatha, Damma, Kasra, Tanween, Sukun, Shaddah, and Dagger Alif (`[\u064B-\u065F\u0670\u06D6-\u06ED]`).
    2. *Typographical Tatweel / Kashida*: `\u0640` used in calligraphy (`اَلْـكَهْف`).
    3. *Cross-Language Character Variants*: Urdu Keheh `ک` (`\u06A9`) vs Arabic Kaf `ك` (`\u0643`), Urdu Goal Heh `ہ` / `ۂ` / `ۃ` (`\u06C1`, `\u06C2`, `\u0629`) vs Arabic `ه` (`\u0647`), and Urdu Choti Yeh `ی` (`\u06CC`) vs Arabic Yeh `ي` (`\u064A`) / Alif Maqsura `ى` (`\u0649`).
    4. *Alif Normalization*: `إ, أ, آ, ٱ` -> `ا`.
  - **The Solution (Universal Normalization Engine)**:
    ```javascript
    function normalizeArabicUrdu(str) {
      if (!str) return "";
      return String(str)
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") // Diacritics
        .replace(/\u0640/g, "") // Tatweel
        .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627") // Alif variants
        .replace(/[\u06CC\u0649\u0626]/g, "\u064A") // Yeh variants
        .replace(/\u06A9/g, "\u0643") // Kaf variants
        .replace(/[\u06C1\u06C2\u0629]/g, "\u0647") // Heh variants
        .replace(/\u0624/g, "\u0648") // Waw variants
        .trim().toLowerCase();
    }
    ```
    Normalizing both the indexed dataset and user queries instantaneously yields 100% fuzzy search accuracy across Arabic and Urdu without third-party dependencies.
- **The `DOMContentLoaded` vs `document.readyState` Bootloader Trap**:
  - Attaching application bootloaders solely to `document.addEventListener("DOMContentLoaded", bootApp)` introduces fatal silent freezes when scripts are executed at the end of `<body>`, restored from bfcache, or injected asynchronously. If `DOMContentLoaded` has already fired, the listener is dead code and never executes.
  - **The Standard State Check**:
    ```javascript
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bootApp);
    } else {
      bootApp();
    }
    ```
- **Fail-Safe Inline Trigger Binding & Cache-Busting Parameters**:
  - In production PWAs, relying solely on dynamic JS event listeners for critical global triggers (such as search buttons) risks complete unresponsiveness if the script is delayed or served from stale browser disk cache.
  - Always pair the trigger with an inline `onclick="openOmnisearch()"` pointing to a guaranteed lightweight inline fallback in `<head>`, and append version query strings (`?v=YYYYMMDD_revN`) to all script and style asset tags.

### 6.4 Two-Tier Hybrid Architecture: Client-Side BM25 + Serverless Gemini RAG for Scriptural Corpora

- **The Scriptural Semantic Gap**:
  - Scriptural corpora contain deep thematic concepts, archaic phrasing, and cross-linguistic vocabulary (Arabic, English, Roman Urdu, Nastaliq Urdu).
  - Users frequently search with semantic intent rather than literal verbatim text (e.g. searching "patience in hardship", "manners of greeting", "parents rights", or "namaz timings").
  - Traditional substring searches (`String.includes`) fail completely on conceptual queries or transposed word order.
- **The Dual-Tier Solution**:
  1. **Tier 1 (Sub-Millisecond Offline Probabilistic BM25)**:
     - Implements Okapi BM25 scoring algorithm ($k_1 = 1.2, b = 0.75$) with inverse document frequency ($\text{IDF}$) across all corpus records.
     - Employs a bidirectional synonym expansion graph (`ISLAMIC_SYNONYMS`: e.g., `namaz` $\leftrightarrow$ `salah` $\leftrightarrow$ `prayer`; `adab` $\leftrightarrow$`manners` $\leftrightarrow$ `akhlaq`).
     - Incorporates dynamic programming Levenshtein distance calculation with a $\ge 0.65$ similarity threshold for resilient typo tolerance.
     - Renders ranked results cards in $< 2\text{ ms}$ with zero network requests and full offline PWA resilience.
  2. **Tier 2 (On-Demand Gemini Flash Grounded RAG Synthesizer)**:
     - Leverages `gemini-2.5-flash` with a low temperature ($0.2$) for factual precision.
     - Assembles the top 4 BM25 retrieved matches as grounded context into the system prompt, instructing the model to synthesize a concise 2–4 sentence scholarly summary.
     - Supports query-language auto-detection (responding in Urdu for Nastaliq/Arabic queries, English for Roman/Latin queries).
     - Uses regex pattern matching (`/\[(?:Surah\s*)?(\d+):(\d+)\]/gi`) to transform scripture citations into interactive `.citation-jump-pill` buttons that invoke `window.QuranAISearchEngine.jumpToSurahAyah(surahId, ayahNum)`.
- **Zero-Key Offline Degradation**:
  - When an API key is not yet configured, the system avoids throwing errors or disabling search. It immediately displays an "Instant Match" card featuring the top BM25 result, clickable citation pills, and an inline "⚙️ Connect Gemini AI" helper to guide the user to Google AI Studio.

### 6.5 Full 6,236 Scriptural Translation Indexing & Dual-Hook Hydration Pattern

- **The Corpus Scale vs Client-Side Storage Paradox**:
  - Scriptural corpora containing thousands of verses (e.g. 6,236 Ayat across 114 chapters) often seem too large for client-side search.
  - By compacting verse records into dense array tuples `[sId, aNum, sNameRoman, sNameAr, arClean, enTrans, urTrans]`, the entire bilingual Quran translation consumes only 2.2 MB uncompressed and $< 700	ext{ KB}$ gzipped.
  - In modern V8/Chromium and WebKit JavaScript engines, tokenizing and indexing all 6,236 Ayat into an inverted BM25 index takes only $83	ext{ ms}$ on startup and $< 6	ext{ ms}$ per search query.
- **Dual-Hook Race-Condition-Free Hydration**:
  - When bundling large static datasets as deferred zero-CORS scripts (`<script src="bundle.js" defer>`), script execution order can vary depending on browser cache, network timing, or service worker interception.
  - Implementing mutual registration hooks eliminates race conditions:
    1. *In the dataset script*: Call `window.SearchEngine.indexCorpus(data)` immediately if the engine is already defined.
    2. *In the engine script*: Check if `window.CORPUS_DATA` is already present on `init()` and index immediately.
  - This guarantees deterministic hydration whether the data or the engine evaluates first.
- **Exact Phrase Priority Boost over Pure BM25 IDF**:
  - Common scriptural queries often contain high-frequency words (e.g. *"Owner of the Day"*, *"Straight Path"*, *"heavens and earth"*).
  - Standard BM25 downweights common terms via Inverse Document Frequency ($	ext{IDF}$).
  - Coupling BM25 with a lightweight exact substring scanner that grants a `+45.0` score boost guarantees that verses containing the verbatim query phrase always rank at the absolute top, followed by semantically related verses expanded via the synonym graph.

### 6.6 Paradigm Shift: Modal Command Palettes vs Native Full-Page Search Studios in High-Density Scriptural Applications

- **The Cognitive & Spatial Failure of Popup Dialogs in Scripture Study**:
  - Modal command palettes (`<dialog>` or fixed overlay `<div class="modal">`) are well-suited for short developer commands (e.g. *VS Code Ctrl+P*, *Spotlight*), but fail fundamentally for sacred literature:
    1. **Text Density & Sacred Typography**: Scriptural verses contain grand Uthmanic calligraphy ($\ge 2.25\text{rem}$), bilingual translations (English + Nastaliq Urdu), and extensive scholarly Tafsir commentary. Cramming this into a 680px floating box forces tiny fonts, double scrollbars, and severe visual claustrophobia.
    2. **Mobile Screen Destruction**: On smartphones, centered dialog margins and backdrop wrappers consume over 50% of the viewport, leaving barely 150px of visible reading height.
    3. **Context Destruction on Tafsir Lookup**: In modal search, clicking an Ayah's exegesis typically navigates the user away or opens another nested modal, permanently destroying their active search results and scroll position.
- **The Native Full-Page Search Studio Architecture (`#tab-search`)**:
  - Instead of a floating modal, search is elevated to a first-class **Native Full-Page Tab** within the application layout:
    - **Zero Screen Loss**: The entire display canvas is dedicated to scripture reading with native browser GPU-accelerated scrolling.
    - **Sticky Cyber-Glass Hero Controller**: Positioned at `sticky; top: 68px; z-index: 35;` with `backdrop-filter: blur(24px);`, housing search input, clear button, category chips, and Makki/Madani filters.
    - **Sub-15ms Live Debounce**: Queries are evaluated instantaneously against the 6,236 Ayat bundle in memory, rendering matching cards in $< 8\text{ ms}$ as the user types.
    - **Full-Width Luxury Scripture Cards**: Render grand Arabic calligraphy ($\ge 2.25\text{rem}$), English translations with luminous gold `<mark class="search-highlight">` highlights, and authentic Urdu Kanzul Iman in Nastaliq.
    - **Inline 1-Tap Expandable Tafsir Drawer**: Clicking `📖 Read Tafsir` slides open an exegesis drawer directly inside that verse's card, displaying complete Sirat-ul-Jinan commentary without navigating away or losing search results.
    - **Celebrated Landing Canvas**: When the search box is empty, the screen displays quick-access thematic exploration chips (*Patience*, *Parents*, *Gratitude*, *Forgiveness*, *Straight Path*, *Charity*, *Paradise*) and celebrated Quranic passages (Al-Fatihah, Ayat al-Kursi, Amanar Rasool, Light Verse, At-Tur), ensuring the user is never faced with an empty void.

### 6.7 Universal Whole-Word Token Boundary Highlighting & Bi-Directional Search Navigation Architecture

- **The Partial Substring Chopping Pitfall**:
  - Naive substring replacement regexes (e.g. `text.replace(new RegExp(query, 'gi'), '<mark>$1</mark>')`) create jarring visual amputations when a user types a prefix or partial word (e.g. typing `"straig"` renders as `[Straig]ht`, highlighting only half of the word).
  - In Arabic script and Urdu Nastaliq typography, chopping words in half is catastrophic: it shatters cursive ligatures, causing connected letters to abruptly detach and rendering sacred text unreadable and visually degraded.
- **Universal Whole-Word Token Boundary Expansion (Big-Tech Pattern)**:
  - Following the standard established by Google Cloud Search, Algolia, Notion, and Elasticsearch (`search_as_you_type` Unified Highlighter):
  - When matching prefix tokens, the highlighter expands the matched substring to encompass the **complete Unicode word token boundary**:
    ```javascript
    const wordRe = new RegExp('(^|[^\\p{L}\\p{M}\\d])(' + tokenPatterns + ')(?=[^\\p{L}\\p{M}\\d]|$)', 'giu');
    return text.replace(wordRe, '$1<mark class="search-highlight">$2</mark>');
    ```
  - Using a positive lookahead `(?=[^\p{L}\p{M}\d]|$)` ensures trailing word boundaries are inspected without being consumed, enabling consecutive words in phrases (e.g. `"Straight Path"`) to be matched and highlighted seamlessly.
- **Arabic Diacritic Interleaving for Vocalized Scripture**:
  - Search queries entered by users are virtually always unvocalized plain Arabic (e.g. `مستق` without tashkeel), whereas the canonical Quranic text contains full diacritical marks (e.g. `الْمُسْتَقِيمَ` with sukun, damma, fatha, kasra).
  - A literal string match fails completely. The solution dynamically interleaves optional Arabic combining mark ranges between each character of the search token:
    ```javascript
    const ARABIC_DIACRITICS = '[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]';
    const letters = t.split('').map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const flexPattern = letters.join(ARABIC_DIACRITICS + '*');
    return '[\\p{L}\\p{M}\\d]*' + flexPattern + '[\\p{L}\\p{M}\\d]*';
    ```
  - This guarantees that typing `مستق` highlights the complete vocalized word `الْمُسْتَقِيمَ` with all sacred diacritical marks preserved intact.
- **Bi-Directional Search Navigation & Context Preservation**:
  - When navigating from search results to deep reading views (e.g. clicking `🔍 Analyzer ↗`), the application must push the return origin to `NavigationHistory`:
    ```javascript
    window.NavigationHistory.pushReturnContext({
      originTab: 'search',
      originScrollY: window.scrollY,
      label: `Search ("${this.lastQuery}")`
    });
    ```
  - This immediately activates the three-tier return UI in the Analyzer:
    1. **Top Cyber-Glass Return Banner** (`#ayah-return-banner`).
    2. **Sticky Quick-Nav Controller Back Button** (`#sticky-return-btn`).
    3. **Floating Always-Visible Return Pill** (`#floating-return-pill`).
  - **Scroll Position Preservation**: When returning to the search tab, passing `{ preventScroll: true }` into `input.focus()` prevents the browser from forcibly scrolling to the top, allowing `window.scrollTo({ top: ctx.originScrollY })` to restore the user's exact reading position among search results.

---

## 7. Neural Cross-Lingual Transliteration & Corpus-Grounded Search Studios

### 7.1 Zero-Latency Roman Urdu & English AI Transliteration and Cross-Lingual Search Studio Architecture

- **The Cross-Lingual Script Barrier**:
  - Millions of South Asian and diaspora users navigate Islamic scriptures using standard QWERTY English keyboards. Typing phonetic Roman Urdu (e.g., `sabr`, `namaz`, `walidain`, `rehmat`, `tauba`) or English queries often yields zero results in conventional search engines because the underlying sacred texts are stored in classical Uthmanic Arabic and Urdu Nastaleeq (*Kanzul Iman*).
- **Two-Pass Non-Destructive Hash Indexing for Multi-Alias Lexicons**:
  - In a curated multilingual dictionary (2,500+ Islamic terms with alternate phonetic spellings), terms frequently share overlapping stems and alternate aliases (e.g., `astaghfirullah` listing `istighfar` or `tauba` as secondary concepts).
  - *Failure Mode*: In a single-pass dictionary iteration, registering alternate spellings can clobber primary canonical keys that appear later in the dataset (`tauba` $\to$ `توبہ` being overwritten by an alias of another term).
  - *The Architectural Rule*: Implement a strict Two-Pass indexing strategy:
    ```javascript
    // Pass 1: Index all canonical primary keys unconditionally
    for (const [key, data] of LEXICON) {
      ROMAN_INDEX.set(key.toLowerCase(), data);
    }
    // Pass 2: Index alternate spellings only if the slot is unclaimed
    for (const [key, data] of LEXICON) {
      if (Array.isArray(data.alt)) {
        for (const alt of data.alt) {
          const cleanAlt = alt.toLowerCase().trim();
          if (!ROMAN_INDEX.has(cleanAlt)) {
            ROMAN_INDEX.set(cleanAlt, data);
          }
        }
      }
    }
    ```
- **Deterministic Homophone Disambiguation vs Noisy N-Grams**:
  - Roman Urdu maps multiple phonetically identical Latin characters to radically different Arabic/Urdu phonemes:
    - `s` $\to$ `س` (sin), `ص` (sad in `sabr` $\to$ `صبر`), or `ث` (tha in `sawab` $\to$ `ثواب`).
    - `z` $\to$ `ز` (zay), `ذ` (dhal), `ض` (dad), or `ظ` (za in `zalim` $\to$ `ظالم`).
    - `t` $\to$ `ت` (te in `tauba` $\to$ `توبہ`) or `ط` (toe in `talut` $\to$ `طالوت`, `tahir` $\to$ `طاہر`).
  - Relying on generic character n-gram transliterators creates high false-positive rates for sacred terms. Maintaining a handcrafted, curated Islamic domain lexicon (including 99 Divine Names, 26 Prophets, essential worship terms, and Quranic roots) guarantees 100% deterministic precision for high-value theological queries.
- **Arabic Definite Article Attachment Boundary Rule**:
  - The Arabic definite article `ال` (*al-*) attaches directly to nouns without whitespace (e.g., `الصبر`, `الرحمن`, `الرحيم`, `الفرقان`).
  - *The Gotcha*: Regexes relying on whitespace boundaries (e.g., `/(^|\s)ال(\s|$)/`) fail to detect authentic Arabic script expressions.
  - *The Invariant*: Use `/(^|\s)ال[\u0600-\u06FF]{2,}/` to properly differentiate Arabic phrases from Urdu.
- **Cross-Lingual BM25 Query Expansion & Cyber-Glass Smart Pills**:
  - When a user types in Roman Urdu or English, the translator expands the search query into a tripartite token stream: `[original, urdu_transliteration, arabic_term]`.
  - BM25 query expansion evaluates all three script representations simultaneously against Quranic text, Kanzul Iman Urdu, and Saheeh International English with exact phrase bonuses ($+15.0$ for Urdu matches, $+10.0$ for English matches).
  - An interactive Cyber-Glass Transliteration Bar provides 1-tap Smart Pills above the input, allowing users to visually inspect detected language and tap any transliterated pill to execute an instantaneous targeted search.

---

### 7.2 Stop-Word Inversion Defense, Unshift-Priority Indexing & Cross-Lingual Inflection Expansion

- **The Stop-Word Inversion Defect in Multilingual Inverted Indexes**:
  - *The Failure Mode*: In an inverted index mapping English definitions/translations to Roman Urdu, Urdu Nastaleeq, and Arabic, tokenizing descriptions with naive character length guards (`token.length > 2`) causes high-frequency grammatical function words (`the`, `and`, `for`, `with`, `from`, `who`, `all`) to map to arbitrary vocabulary items.
  - *The Concrete Vulnerability*: An entry defining `shaitan` with `"en": "The Accursed / Devil / Satan"` registers the token `'the'` under `shaitan`. Because dictionary traversal assigns mappings sequentially, `'the'` is mapped permanently to `shaitan`. Consequently, *every* legitimate English query beginning with "the" (`the believers`, `the righteous`, `the angels`, `the truth`, `the merciful`) transliterates to `شیطان` (Satan) in the live transliteration bar!
  - *The Defense Protocol*:
    1. Define an explicit, immutable `ENGLISH_STOP_WORDS` set (`the`, `and`, `for`, `with`, `from`, `who`, `all`, `that`, `this`, `have`, `are`, `were`, `will`, `into`, `onto`, `upon`, `about`, `between`, `among`, `their`, `there`, `which`, `would`, `could`, `should`).
    2. Exclude all stop words from the single-word `ENGLISH_INDEX` and query expansion generators (`if (ENGLISH_STOP_WORDS.has(w)) continue;`).
    3. Build a dedicated `ENGLISH_PHRASE_INDEX` that stores multi-word canonical phrases (e.g. `the straight path`, `the righteous`, `day of judgment`, `throne verse`, `the believers`) intact. The tokenizer queries the phrase index *first* before falling back to individual token lookups.
    4. Implement **Unshift-Priority Indexing**: Always insert canonical Islamic lexicon entries at the head of index candidate arrays (`unshift()`) rather than appending (`push()`). This guarantees that foundational theological definitions always take precedence over noise from general root or word-frequency datasets.
- **Cross-Lingual Inflectional Expansion in Scriptural BM25 Search**:
  - *The Morphological Mismatch*: In Urdu Nastaleeq translations (such as *Kanzul Iman*), words frequently appear in plural, oblique, or conjugated forms. For example, the primary Quranic prescription verse for fasting (Surah Al-Baqarah 2:183) uses the plural `روزے` (*roze*), whereas a user typing `roza` or searching for fasting produces the singular `روزہ`.
  - Without cross-lingual inflection expansion, the primary verse receives $0$ exact phrase bonus and ranks lower than peripheral occurrences ($23.96$ vs $> 100$).
  - *The Solution*: In `expandSearchQuery`, detect canonical theological terms and automatically inject known Urdu inflections and plural variants:
    - `roza` $\to$ `روزے`, `روزوں`, `روزہ`
    - `namaz` $\to$ `نمازیں`, `نمازوں`, `نماز`
    - `gunah` $\to$ `گناہ`, `گناہوں`
    - `neki` $\to$ `نیکی`, `نیکیاں`, `نیکیوں`
    - `kafir` $\to$ `کافر`, `کفار`, `کافروں`
    - `muslim` $\to$ `مسلمان`, `مسلمانوں`, `مسلم`
    - `momin` $\to$ `مومن`, `مومنین`, `مومنوں`
    - `munafiq` $\to$ `منافق`, `منافقین`, `منافقوں`
  - In `BM25CorpusIndex.prototype.search`, collect all `urduExpansions` (weight $\ge 0.95$) and award the $+45.0$ exact phrase bonus for matches against any inflected variant. In Surah 2:183, this raises the BM25 score from $23.96$ to $103.97$, elevating the verse into the top 3 results.
- **Strict HTML Entity Sanitization in Transliteration Chips**:
  - Transliteration bars dynamically render chips based on user keyboard input. Directly inserting unescaped chip labels or values into `.innerHTML` creates an XSS vulnerability when queries include characters like `<`, `>`, `&`, or `"`.
  - Enforce `escapeHtml(str)` across all chip attributes (`data-val`, `data-target`, display labels) before template interpolation.
- **Mobile Touch Target Sizing on Transliteration Chips (Directive 5)**:
  - Small pills easily fall below ergonomic touch standards on mobile viewports.
  - Enforce `min-height: 38px; padding: 6px 14px;` on desktop, scaling to `min-height: 44px; padding: 8px 16px;` on `@media (max-width: 640px)` with `cursor: pointer; touch-action: manipulation; user-select: none;` and procedural acoustic feedback (`AudioSFX.playClick()`).

---

### 7.3 100% Quranic-Grounded Tarjuma Search, Zero Non-Quranic Synonyms, and Sacred Calligraphy Preservation

- **The Pitfall of Generic Non-Quranic Dictionary Synonyms**:
  - Generic bilingual dictionaries propose abstract synonyms (e.g. suggesting *خاتون* or *عفیفہ* for woman, or *والدین* for parents).
  - In the authentic text of *Kanzul Iman*, *خاتون* appears in 0 Ayat, and *والدین* appears in 0 Ayat (the Quran translates parents as *ماں باپ* across 24 Ayat). Suggesting non-Quranic words causes scriptural search engines to yield 0 results or irrelevant verses.
  - *The Architectural Rule*: Suggestion chips in scriptural search must be 100% grounded in the 6,405 unique words and multi-word phrases extracted directly from the authentic translation corpus, accompanied by verified Ayah counts (e.g. `[ ✍️ تمہاری عورتیں (3 Ayat) ]`, `[ ✍️ اپنی عورتوں (4 Ayat) ]`, `[ ✍️ ماں باپ (24 Ayat) ]`).
- **Consonant Skeleton Indexing for Roman Urdu Typo Tolerance**:
  - Users typing on English QWERTY keyboards introduce phonetic typos and spelling variations (e.g. `tumhari auratein` vs `tumari aurtein` vs `tmhari auraten`).
  - Stripping vowels and non-alphabetic characters yields a consonant skeleton (`tmhrrtn` vs `tmrrtn`).
  - *The Isolation Guard*: Skeletons must be matched at the individual word level rather than across concatenated sentences to prevent false cross-word matches (e.g., preventing the English phrase *most merciful* from falsely matching the skeleton for *tumari* (`tmr`)). Requiring identical root initial consonants (`sk[0] === querySkel[0]`) cleanly resolves typos to the authentic Quranic phrase.
- **Exact Multi-Word Tarjuma BM25 Boost & Tiered Results Sectioning**:
  - In a 6,236 Ayat corpus, common individual words like *tumhari* appear across 200+ verses. Standard BM25 token summation can drown out the target verse.
  - Implementing a $+300.0$ Exact Primary Phrase Boost and $+50.0$ Leading Position Boost rockets the target verse (Surah Al-Baqarah 2:223 for `"tumhari auratein"`) straight to **Rank #1** with score $> 400$.
  - The UI structures search results into two distinct visual tiers:
    1. **`🎯 Best Match / Exact Tarjuma (بہترین مطابقت)`** at the top with a glowing gold `[ 🎯 Best Match ]` badge.
    2. **`💡 Related & Similar Verses (متعلقہ و مشابہ آیات)`** for secondary contextual occurrences.
- **Sacred Arabic Vocalization Preservation (Tashkeel / Harakat)**:
  - In search bundle compilation (`scripts/compile_ayat_search_bundle.py`), store the full vocalized Arabic calligraphy (`item[4]`) with all Zabar, Zer, Pesh, Shaddah, Sukun, and circular Ayah rosettes (`۝ [num]`), while storing unvocalized clean Arabic (`item[7]`) for internal token indexing.
  - When displaying search cards in Tarjuma mode, restrict `<mark>` highlighting to the Urdu translation text, preserving the sacred Arabic text untampered.

---

### 7.4 Quranic Transliteration Integrity, Negative Particle Homophone Disambiguation & Whole-Word Token Boundary Precision

- **The Negative Particle & Alt-Form Lexicon Collision Trap**:
  - *The Defect*: In multi-lingual Islamic search systems spanning Roman Urdu, Urdu, Arabic, and English, homophones with cross-language particle overlap cause catastrophic mistranslations. Specifically:
    1. Mapping Roman Urdu particle `"na"` (meaning "no/not" in Urdu: `نہ`) to Arabic negative particle `لا` produces ungrammatical hybrid gibberish (`لا بھیجنا` instead of `نہ بھیجا`).
    2. Registering past-tense verbs (e.g. `bheja`) inside the alternate array of an infinitive headword (e.g. `bhejna`) causes the transliterator to output the uninflected infinitive `بھیجنا` instead of the past-tense `بھیجا`.
    3. Omitting high-frequency compound pronouns (`hamne` / `humne`) forces the engine into generic phonetic syllable guessing, yielding erroneous spellings like `ہامنے`.
  - *The Architecture*:
    - Distinct Lexicon Priming: Map `"na"` directly to `{ ur: "نہ", ar: "نہ", en: "No / not" }`.
    - Explicit Inflected Entries: Give past-tense verbs (`"bheja"`) their own dedicated lexicon record mapping directly to `"بھیجا"`.
    - Compound Pronoun Registration: Register `"hamne"` and `"humne"` explicitly as `{ ur: "ہم نے", en: "We" }`.
- **Orthographic Normalization: Punctuation Stripping & Whitespace Collapsing**:
  - *The Defect*: Verses in scripture corpora frequently contain typographical double spaces (`"تمہیں  نہ"`) or attached Urdu full-stop khatma punctuation (`"بھیجا۔"`). If `normalizeArabicUrdu` does not replace punctuation with whitespace and collapse consecutive whitespace (`[\s\u200c\u00a0]+`), phrase searches using `.includes("ہم نے تمہیں نہ بھیجا")` fail across all documents.
  - *The Fix*: In `normalizeArabicUrdu`, strip all punctuation marks (`[۔،؛؟!.?,()[\]"':\-–—]`) into spaces and collapse multiple spaces into a single space before token indexing.
- **Whole-Word Boundary Precision in Proximity Matching**:
  - *The Defect*: Using bare `.includes(token)` for short words (such as 2-letter particle `نہ`) causes substrings of longer words (e.g. `نہیں` [nahin], `کہنا` [kehna]) to falsely trigger positive matches. Consequently, an affirmative verse like Surah 23:23 (*"اور بیشک ہم نے نوح کو اس کی قوم کی طرف بھیجا"*) erroneously receives full proximity points and outranks authentic negative-particle verses.
  - *The Architecture*: Enforce whole-word boundary matching: `const hasWord = (text, word) => (' ' + text + ' ').includes(' ' + word + ' ')`. This guarantees that negative particles (`نہ`) are never matched inside affirmative negation tokens (`نہیں`), allowing authentic parallel verses (Surah 21:107, 25:56, 17:105, 34:28, 17:54, 4:80) to dominate the top ranks.
- **Thematic Grounding & Exact Tarjuma Tier Prioritization**:
  - Surah Al-Anbiya (21:107) — *"وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ"* (*"اور ہم نے تمہیں نہ بھیجا مگر رحمت سارے جہان کے لیے"*) holds universal thematic primacy for `"hamne tumhe na bheja"`.
  - Award the Canonical Priority Boost (+40.0) alongside the Exact Multi-Word Tarjuma Boost (+300.0) so that Surah 21:107 consistently ranks #1 with the gold `[🎯 Best Match]` badge, followed immediately by the other exact parallel verses.

---

### 7.5 Real-Time Corpus-Grounded Verification Engine vs Static Phrase Dictionaries & Exact-Query Smart Pill Priority

- **The Fragility of Static Phrase Dictionaries**:
  - *The Failure Mode*: Hardcoded phrase dictionaries (e.g. `QURANIC_TARJUMA_PHRASES`) inevitably suffer from two fatal failure modes:
    1. *Coverage Blindspots*: Any legitimate Quranic query phrase omitted from the dictionary fails to generate smart suggestions or count badges.
    2. *Relevance Bleed*: Broad or fuzzy matching against a static dictionary surfaces completely unrelated, disparate phrases (e.g., searching `"tumhare liye tumhara deen"` produced suggestions for `"تمہاری عورتیں تمہارے لیے کھیتیاں ہیں"` and `"سب تعریفیں اللہ کے لئے ہیں"`).
  - *The Architectural Solution*: Complete elimination of static phrase dictionaries. Instead, deploy an omnipresent in-memory corpus index (`CorpusVerseIndex`) initialized on boot across all 6,236 canonical Ayat of both *Kanzul Iman* and *Kanzul Irfan*.
- **Sub-3ms In-Memory Corpus Verification Engine (`CorpusVerseIndex`)**:
  - *Data Pre-Normalization*: Pre-normalizes all 6,236 Urdu verses by stripping diacritics, unifying character variants (`ئے` $\rightarrow$ `یے`, `ۂ` $\rightarrow$ `ہ`), removing punctuation, and collapsing whitespace.
  - *Dynamic N-gram & Sub-phrase Extraction*: Given any candidate transliterated phrase, queries the corpus in real-time. If the full phrase exists, returns exact verse counts and citations (e.g., `"تمہارے لیے تمہارا دین"` $\rightarrow$ 2 Ayat: Surah 109:6 and 5:3). It also extracts authentic contiguous sub-phrases (e.g., `"تمہارے لیے تمہارا"` $\rightarrow$ 4 Ayat) and discovers parallel Quranic phrasings (`تمہیں` $\leftrightarrow$ `تم کو`).
- **Strict Query Alignment & Overlap Threshold ($\ge 50\%$)**:
  - *The Overlap Filter*: In query expansion, every variant token or phrase must share $\ge 50\%$ word overlap with the transliterated user query (`overlap / max(vWords.length, transWords.length) >= 0.5`).
  - *Purging Irrelevant Suggestions*: Any dictionary or corpus phrase falling below this threshold is unconditionally rejected, guaranteeing that unrelated phrases can never bleed into smart pills or search tokens.
- **Smart Pill Ranking & Priority Hierarchy**:
  - When rendering suggested search pills:
    1. *Exact Full Query Transliteration Always First*: If the user's complete transliterated query matches the corpus, it is awarded position #1 among suggestion pills.
    2. *Specific Before General (Token Length Descending)*: Multi-word sub-phrases (e.g., 3-word sub-phrase) take precedence over 2-word or single-word fragments.
    3. *Frequency Tie-Breaking*: Phrases with equal token lengths are sorted by Ayat frequency descending.
- **Mobile Dual-Translation Visual De-cluttering**:
  - *Author Repetition Removal*: Eliminating repetitive multi-line scholar attributions (`امام احمد رضا خان علیہ الرحمہ`) from rendering inside every single verse card header on mobile devices saves up to 40% vertical viewport space.
  - *Cyber-Glass Badging*: Replaced clutter with sleek, color-coded badges (`[ Kanzul Iman ]` in amber gold, `[ Kanzul Irfan ]` in cyan blue) with author names embedded in the HTML `title` tooltip for desktop hover discovery.

---

### 7.6 Token-Level Hybrid Transliteration, Mixed-Script Bi-Directional Normalization & Typing Flow Continuation

- **The "English-Only Trapped State" in Multi-Lingual Search Systems**:
  - *The Failure Mode*: In dual-language transliterating search engines, users commonly begin typing in Roman Urdu (e.g. `thikana jahannam`), accept an authentic script suggestion (`✍️ ٹھکانہ جہنم`), and then continue refining their thought using their standard QWERTY keyboard (e.g. typing `hi usi`).
  - *The Cascade of Errors*:
    1. *Blind String Classification*: Standard language detectors check for Arabic/Urdu characters (`[\u0600-\u06FF]`) and classify the whole string as `'urdu'`.
    2. *Transliteration Bypass*: Treating the string as already-native Urdu bypasses transliteration, leaving newly typed Roman tokens permanently in Latin letters (`ٹھکانہ جہنم hi usi`).
    3. *Bi-Directional Text Scrambling*: Mixing LTR Latin tokens with RTL Nastaleeq without token-level script boundaries causes visual inversion (`✍️ hi usi ٹھکانہ جہنم`).
    4. *Corpus Retrieval Failure*: Because Quranic scripture translations contain no Latin characters like `hi usi`, the query fails to match authentic verses (Surah 3:162, 4:97, 79:39).
- **The Token-Level Hybrid Transliteration Architecture**:
  - *Mixed Script Detection*: Detect `'mixed_urdu'` when a query contains both Arabic/Urdu Unicode (`[\u0600-\u06FF]`) and Latin letters (`[a-zA-Z]`).
  - *Token-Level Separation*: Split input preserving whitespace delimiters. For each token:
    - If already Arabic/Urdu: preserve native script intact.
    - If Latin/English: transliterate through lexicon mapping and phonetic digraph processing (`hi` $\rightarrow$ `ہی`, `usi` $\rightarrow$ `اسی`).
  - *Unified Script Synthesis*: Recombine into a pure, unified Urdu phrase (`ٹھکانہ جہنم ہی اسی`), completely eliminating Latin characters from Quranic corpus queries.
- **Bi-Directional Isolation & Input Continuation Ergonomics**:
  - *Input Alignment*: Declare `dir="auto"` on search inputs to dynamically align text flow according to the primary typing direction, preventing cursor-jumping glitches.
  - *Seamless Pill Tap Continuation*: When a suggestion chip is tapped:
    1. The search input is updated to clean, unified Urdu text with trailing space (`targetVal.trim() + ' '`).
    2. Focus is retained (`input.focus()`) and the caret is explicitly placed at the end (`input.setSelectionRange(len, len)`).
    3. The user can seamlessly continue typing further Roman words without being locked into Latin letters.