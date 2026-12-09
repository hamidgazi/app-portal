# 📖 Ajaib-ul-Quran ma Gharaib-ul-Quran — Shortest-to-Longest Online Reader

*(عجائب القرآن مع غرائب القرآن — ترتیب از مختصر تا طویل مع مستند قرآنی آیات، ترجمۂ کنز الایمان و تفسیر صراط الجنان)*

> **Author:** Allama Abdul Mustafa Azmi (رحمۃ اللہ علیہ) · **Takhreej:** Majlis Al-Madina-tul-Ilmiyah  
> **Live 24/7 Portal:** [https://hamidgazi.github.io/app-portal/17-Ajaib-ul-Quran/index.html](https://hamidgazi.github.io/app-portal/17-Ajaib-ul-Quran/index.html)

---

## 1. 🎯 Project Purpose & Executive Overview

This project digitizes the complete 434-page DawateIslami edition of **عجائب القرآن مع غرائب القرآن** (*Ajaib-ul-Quran ma Gharaib-ul-Quran*) into a structured, offline-first Progressive Web Application (PWA) designed specifically for reading Quranic stories **from shortest to longest**.

### 🌟 Key Capabilities
1. **Shortest-to-Longest Queue (`#1` to `#138`)**: All **138 numbered main articles** across **عجائب القرآن (67)** and **غرائب القرآن (71)**—with all **100 nested Fihrist sub-headings** kept intact inside their parent stories and **3 editorial prefaces** placed in a dedicated drawer—are word-counted, estimated in reading minutes, categorized (`Quick ≤420w`, `Short ≤750w`, `Medium ≤1250w`, `Deep 1250w+`), and ranked ascending by length, with 1-tap toggles for `Longest → Shortest` and `Original Book Order`.
2. **100% Grounded Quranic Ayat & Kanzul Iman (`01-Quran-Deep-Analyzer`)**: Every quoted Quranic verse is resolved against the canonical 6,236-Ayah corpus in [`01-Quran-Deep-Analyzer`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/01-Quran-Deep-Analyzer/README.md), rendering authentic Uthmani Arabic (`Al_Mushaf.ttf`) paired with **Kanzul Iman**, plus a 1-tap **Study Drawer** (lazy-loading `data/ajaib_tafsir_bundle.js`) for **Kanzul Irfan**, English translation, and **Tafsir Sirat-ul-Jinan**.
3. **Inbox-Zero Reading Flow & Deep-Link Sub-Topics**: `Unread` / `Completed` / `Starred` / `All` tabs, `Resume Reading` hero banner, clickable nested sub-topic chips on cards (`≤3` visible + `+N more` expander), hierarchical Fihrist drawer (`138` main articles + `100` indented sub-headings), `Prefaces (3)` drawer, bottom-of-card `Mark Read` with `4s` Undo toast, and JSON progress Export/Import.
4. **Smartphone Book-Reader Ergonomics, Urdu RTL Typography & Zero-Music Jurisprudence**: Edge-to-edge `100dvh` mobile reading canvas with directional chrome auto-hide, inline `Aa` Reader Studio (Theme, `Noto Naskh` / `Mehr Nastaliq` / `Nafees Nastaliq`, size, `Right`/`Justify`, and Screen Wake-Lock), per-story scroll resume + `~X min left` HUD, 5-slot thumb Bottom Dock, Android hardware Back gesture support, and procedural Web Audio UI feedback (zero music).

---

## 2. 📦 Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Deliverable | Format | Access&nbsp;Link | Description |
| :--- | :---: | :--- | :--- |
| **Offline PWA Reader** | `HTML / PWA` | [`index.html`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/index.html) | Shortest-to-longest Inbox-Zero Urdu story reader with Focus Mode & Quran Study Drawer. |
| **Master Urdu Corpus** | `Markdown` | [`AJAIB_UL_QURAN_MASTER.md`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/AJAIB_UL_QURAN_MASTER.md) | Complete 138-article + 3-preface Urdu compilation ordered shortest to longest with index table. |
| **Stories JSON Dataset** | `JSON` | [`data/ajaib_stories.json`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/data/ajaib_stories.json) | Canonical structured dataset with word counts, length tiers, and hydrated Quran blocks. |
| **Zero-CORS JS Bundle** | `JavaScript` | [`data/ajaib_stories_data.js`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/data/ajaib_stories_data.js) | Precompiled `window.AJAIB_STORIES_DATA` bundle for offline & `file:///` execution. |
| **Lazy Quran Tafsir Bundle** | `JavaScript` | [`data/ajaib_tafsir_bundle.js`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/data/ajaib_tafsir_bundle.js) | On-demand `window.AJAIB_QURAN_EXTRAS` with Kanzul Irfan & Sirat-ul-Jinan exegesis. |
| **241-Topic Fihrist Index** | `JSON` | [`data/fihrist_index.json`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/data/fihrist_index.json) | Verified Table of Contents mapping 145 Ajaib + 96 Gharaib topics to book pages. |
| **Verification Suites** | `Python / CDP` | [`tests/`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/17-Ajaib-ul-Quran/tests/) | Corpus parity, Quran fidelity, `node --check`, and headless Chromium E2E tests. |

</div>

---

## 3. 🌳 Annotated Directory Tree

```text
c:/Users/Shop PC 2/OneDrive/Desktop/Antigravity Files/17-Ajaib-ul-Quran/
├── README.md                        # Project navigation hub (this file)
├── AJAIB_UL_QURAN_MASTER.md         # Canonical 138-article + 3-preface Urdu Markdown compilation
├── index.html                       # Offline-first Shortest-to-Longest PWA Reader
├── manifest.json                    # W3C PWA Web App Manifest
├── sw.js                            # Cache-first offline Service Worker
├── css/
│   └── reader.css                   # 4-theme RTL typography & 48px touch ergonomics
├── js/
│   └── app.js                       # Defensive bootloader, Inbox-Zero queue & Tafsir drawer
├── data/
│   ├── fihrist_index.json           # 241 verified Fihrist entries (145 Ajaib + 96 Gharaib)
│   ├── ajaib_stories.json           # Structured master corpus
│   ├── ajaib_stories_data.js        # Zero-CORS stories JS bundle
│   └── ajaib_tafsir_bundle.js       # Lazy-loaded Kanzul Irfan & Sirat-ul-Jinan bundle
├── fonts/
│   ├── Al_Mushaf.ttf                # Sacred Uthmani Quranic Arabic calligraphy
│   ├── Mehr_Nastaliq_Web_3.ttf      # Fast web Nastaliq typeface
│   └── NafeesWeb.ttf                # Classic scholarly Nastaliq typeface
├── icons/
│   ├── icon.svg
│   ├── icon-192.png
│   └── icon-512.png
├── scripts/
│   ├── rasterize_pdf.py             # 2.5x PyMuPDF page image renderer
│   ├── extract_fihrist.py           # Fihrist Gemini Vision extractor
│   ├── ocr_pages_gemini.py          # Resumable SQLite-backed Vision OCR pipeline
│   ├── ground_quran_verses.py       # 01-Quran-Deep-Analyzer verse & Tafsir hydrator
│   └── build_stories_corpus.py      # Shortest-to-longest compiler & Markdown builder
├── tests/
│   ├── test_corpus_and_pwa.py       # Corpus, Quran parity, node --check & PWA suite
│   └── test_e2e_browser.py          # Headless Chromium Desktop & Mobile E2E suite
└── archive/
    ├── extraction_cache.db          # SQLite page OCR checkpoint database
    ├── segmentation_audit.json      # Topic boundary alignment log
    └── unmatched_verses_report.json # Unmatched/partial verse audit log
```

---

## 4. ⚡ Quick-Start & Maintenance Commands

```powershell
# 1. Recompile shortest-to-longest corpus & Quran grounding from SQLite cache
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\17-Ajaib-ul-Quran\scripts\build_stories_corpus.py"

# 2. Run automated corpus, Quran parity, and node --check tests
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\17-Ajaib-ul-Quran\tests\test_corpus_and_pwa.py"

# 3. Run headless Chromium E2E tests (Desktop 1280x800 + Mobile 390x844)
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\17-Ajaib-ul-Quran\tests\test_e2e_browser.py"

# 4. Sync to App Portal & deploy live to GitHub Pages
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal\build_portal.py"
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal\deploy_github.py"
```

---

## 5. 🛡️ Automated Quality & Verification Status

- **Corpus Completeness**: `241 / 241` Fihrist topics (`145` Ajaib + `96` Gharaib) verified with monotonic shortest-to-longest ranking.
- **Quranic Fidelity**: Full verses hydrated verbatim from `01-Quran-Deep-Analyzer` (`arabic`, `Kanzul Iman`, `Kanzul Irfan`, and `Sirat-ul-Jinan` Tafsir).
- **JavaScript & PWA Integrity**: Validated via `node --check`, `IntersectionObserver` chunked rendering, `>= 48px` touch targets, and Zero-Music procedural SFX.
