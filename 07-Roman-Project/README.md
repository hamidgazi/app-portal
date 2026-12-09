# 📚 Roman Urdu Publishing Division & Editorial Mobile Studio (v2.0)
## (شعبہ نشر و اشاعت: اسلامی رومن کتب و موبائل ریڈر اسٹوڈیو)

> **Canonical Digital Reference Library, Semantic Web Compiler & Offline PWA Reader**  
> Editorial Director & Roman Murattib: **Hamid Gazi (Surat, Gujarat)**  
> Live 24/7 Mobile Web Reader: [https://hamidgazi.github.io/app-portal/07-Roman-Project/](https://hamidgazi.github.io/app-portal/07-Roman-Project/)

---

## 🎯 1. Division Mission & Editorial Standards (v2.0)

The **Roman Urdu Publishing Division** preserves classical Hanafi jurisprudence and Islamic scholarly literature in dignified, searchable Roman Urdu. Built for young and international readers on mobile and desktop, **Edition v2.0** pairs zero-box book typography with offline-first PWA resilience and instant phonetic search.

### 🌟 Core Capabilities & Architecture
1. **Semantic Book Compiler (`scripts/compile_web_library.py`)**:
   - Compiles all **4 canonical books (385 chapters/topics, 5,014 semantic blocks)** into zero-CORS `data/library_catalog.js`.
   - **Mid-Sentence Stitcher & Scoped Footnote Engine**: Repairs split sentences across *Bahar-e-Shariat Part 16* and *Islami Zindagi* print-page boundaries and resolves **1,885 footnotes** cleanly without per-page number collisions.
   - **Bilingual Tri-Mode Architecture (Book #4)**: Supports parallel **Roman Urdu**, **Urdu (`اردو`)**, and responsive **Both (`دونوں`)** views (stacked RTL/LTR on mobile, 2-column open-book spread on desktop) with zero-jump scroll preservation and Mehr Nastaleeq / Naskh switching.
   - **Content Recovery**: Preserves all **263** *Qareena-e-Zindagi* subheadings/Arabic Duas and **8** *Naqsh/Taweez* tables, eliminates raw Markdown leaks (`###`, backticks, collapsed couplets), and deduplicates 728 honorific tails.
   - **Strict Inline BiDi Isolation**: Wraps **3,131** inline Arabic runs (`ﷺ`, `رَضِيَ اللهُ عَنْهُ`) inside `<span class="bidi-rtl" dir="rtl">` (`unicode-bidi: isolate`) so punctuation never reverses on line wrap.
2. **Pure Book Zero-Box Typography & Offline Bundling**:
   - Switchable **Book Serif** (*Palatino/Georgia*) and **Clean Sans**, bundled offline **`Al_Mushaf.ttf`** (Arabic) + **`Mehr_Nastaliq_Web_3.ttf`** (Urdu Nastaleeq), measure & line-height presets, and **4 calibrated themes** (*AMOLED Warm-Ink*, *Midnight Obsidian*, *Warm Sepia*, *Crisp Paper Light*).
   - Hanging editorial kickers (`MAS'ALA`, `HADEES`, `TARJUMA`), centered poetic *Sher* rhythm, monochrome inline SVG icons, and an immutable **54px anti-hysteresis sticky header** ($\Delta h = 0$) with hairline progress bar.
3. **Granular Copy/Share, Study Hub & Phonetic BM25 Search**:
   - Tap any Mas'ala/Hadith/paragraph for a quiet **Block Action Pill**: 1-tap Copy with exact scholarly citation, direct WhatsApp share, ink Highlight cycling, personal Study Note, or **Multi-Quote Tray** digest builder.
   - **Phonetic Roman-Urdu BM25 Engine (`js/search.js`)**: Matches orthographic variants (`wudu`/`wuzu`, `masla`/`mas'ala`, `hadith`/`hadees`, `luqma`/`laqamah`) with chapter-grouped KWIC snippets and direct scroll-to-paragraph highlight, plus **In-Chapter Find**.
   - **Full Offline PWA**: Installable `manifest.json`, `sw.js` cache-first service worker, per-book auto-resume, Screen Wake Lock, JSON backup export/import, and procedural Web Audio clicks under strict Zero-Music Jurisprudence.

---

## 📦 2. Deliverables & Published Works Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| # | Work / App | Scope&nbsp;&amp;&nbsp;Details | Production&nbsp;Formats | Direct&nbsp;Clickable&nbsp;Links |
| :---: | :--- | :--- | :---: | :--- |
| **🌐** | **Editorial Mobile Web Reader (v2.5)** | **4 Books • 385 Chapters/Topics • 5,014 Blocks**<br>Bilingual `[Roman | اردو | Both]` switcher, dual-script phonetic search, single-ruling WhatsApp citations, 4 themes, bundled offline fonts, highlights/notes &amp; PWA. | • Offline PWA (`manifest.json` + `sw.js`)<br>• Zero-CORS Static JS | [📱 Open Web Reader](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/index.html)<br>[Islami Zindagi Direct](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/islami-zindagi.html)<br>[Data Catalog JS](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/data/library_catalog.js) |
| **01** | **Ghalat Fehmiyan Aur Unki Islaah**<br>*(غلط فہمیاں اور ان کی اصلاح)* | **185 Topics**<br>Hanafi Fiqh misconceptions, social customs, and corrective rulings by Hazrat Maulana Tatheer Ahmad Razvi. | • A5 Mobile DOCX / PDF<br>• A4 Print DOCX / PDF<br>• Master Markdown Draft | [A5 Mobile PDF](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/01-Ghalat-Fehmiyan/Ghalat_Fehmiyan_Aur_Unki_Islaah_A5_Mobile.pdf)<br>[A4 Print PDF](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/01-Ghalat-Fehmiyan/Ghalat_Fehmiyan_Aur_Unki_Islaah_A4_Print.pdf)<br>[Master Draft](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/01-Ghalat-Fehmiyan/Ghalat_Fehmiyan_Master_Draft.md) |
| **02** | **Qareena-e-Zindagi**<br>*(قرینۂ زندگی)* | **131 Canonical Chapters**<br>Hanafi marital ethics, family rights, nikah, preserved Arabic Duas &amp; 8 Naqsh matrices by Hazrat Maulana Farooq Khan Razvi. | • A5 Mobile DOCX / PDF<br>• A4 Print DOCX / PDF<br>• Master Markdown Draft | [A5 Mobile PDF](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/02-Qareena-e-Zindagi/Qareena_E_Zindagi_A5_Mobile.pdf)<br>[A4 Print PDF](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/02-Qareena-e-Zindagi/Qareena_E_Zindagi_A4_Print.pdf)<br>[Master Draft](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/02-Qareena-e-Zindagi/Qareena_E_Zindagi_Master_Draft.md) |
| **03** | **Bahar-e-Shariat (Part 16)**<br>*(بہارِ شریعت - حصہ ۱۶)* | **47 Canonical Chapters**<br>Kitab al-Hazr wal-Ibahah: 850 Ahadith, 568 Masail &amp; 1,780 scoped footnotes by Sadrush Shariah Allama Amjad Ali Azmi. | • ISO B5 Medium DOCX<br>• A5 Mobile DOCX<br>• A4 Desktop DOCX<br>• Master Markdown Draft | [B5 Medium DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/03-Bahar-e-Shariat-Part-16/Bahar_E_Shariat_Part_16_B5_Medium.docx)<br>[A5 Mobile DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/03-Bahar-e-Shariat-Part-16/Bahar_E_Shariat_Part_16_A5_Mobile.docx)<br>[A4 Desktop DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/03-Bahar-e-Shariat-Part-16/Bahar_E_Shariat_Part_16_A4_Print.docx)<br>[Master Draft](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/03-Bahar-e-Shariat-Part-16/Bahar_E_Shariat_Part_16_Master_Draft.md) |
| **04** | **Islami Zindagi (Bilingual)**<br>*(اسلامی زندگی)* | **22 Canonical Chapters • 614 Blocks • 105 Footnotes**<br>Parallel Urdu (`اردو`) + Roman Urdu + Arabic dual-script edition by Mufti Ahmad Yar Khan Naeemi. | • Bilingual PWA Mode<br>• Urdu &amp; Roman Masters<br>• Aligned Bilingual JSON | [📗 Book README](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/04-Islami-Zindagi/README.md)<br>[Urdu Master](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/04-Islami-Zindagi/Islami_Zindagi_Urdu_Master.md)<br>[Roman Master](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/04-Islami-Zindagi/Islami_Zindagi_Roman_Master.md)<br>[Bilingual JSON](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/07-Roman-Project/04-Islami-Zindagi/data/islami_zindagi_bilingual.json) |

</div>

---

## 🌳 3. Division Directory Tree

```
07-Roman-Project/
├── README.md                              # 📖 Division Master Catalog & Navigation Hub
├── index.html                             # 📱 Editorial PWA Reader Shell (Constant 54px Header)
├── islami-zindagi.html                    # 🔗 Direct App Portal Redirect (#islami_zindagi)
├── manifest.json                          # 📲 Installable Standalone Web App Manifest
├── sw.js                                  # ⚡ Offline-First Cache-First Service Worker
├── css/
│   └── reader.css                         # 4 Themes, Serif/Sans, Bilingual RTL Spread, 48px Hitboxes
├── js/
│   ├── search.js                          # 🔍 Offline Dual-Script Urdu + Roman BM25 & KWIC Search
│   └── app.js                             # ⚙️ Isolated Bootloader, 3-Way Lang Switcher, Pill, Notes
├── fonts/
│   ├── Al_Mushaf.ttf                      # Bundled Sacred Arabic Typography
│   └── Mehr_Nastaliq_Web_3.ttf            # Bundled Urdu Nastaleeq Font
├── icons/
│   ├── icon.svg                           # Vector Crescent & Open Book Emblem
│   ├── icon-192.png                       # 192x192 Maskable App Icon
│   └── icon-512.png                       # 512x512 Maskable App Icon
├── data/
│   └── library_catalog.js                 # Compiled Static Payload (385 Chapters, 5,000 Blocks)
├── scripts/
│   ├── compile_web_library.py             # Semantic Markdown AST, Stitcher, BiDi & Footnote Compiler
│   └── polish_all_manuscripts.py          # Shared Publication Casing, `yeh`/`-ein` & Honorific Engine
├── tests/
│   └── test_web_reader.py                 # 66-Gate Verification Suite + Linguistic & Casing Tests
├── 01-Ghalat-Fehmiyan/                    # 📕 Book 1: Ghalat Fehmiyan Aur Unki Islaah (185 Topics)
├── 02-Qareena-e-Zindagi/                  # 📗 Book 2: Qareena-e-Zindagi (131 Chapters)
├── 03-Bahar-e-Shariat-Part-16/            # 📘 Book 3: Bahar-e-Shariat Part 16 (47 Chapters)
└── 04-Islami-Zindagi/                     # 📗 Book 4: Islami Zindagi Bilingual (22 Chapters)
```

---

## ⚡ 4. Quick-Start & Maintenance Commands

### Compile Library Catalog:
```powershell
cd "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\07-Roman-Project"
py -3.13 scripts/compile_web_library.py
```

### Run Automated Web Reader Verification (66 Gates):
```powershell
cd "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\07-Roman-Project"
py -3.13 tests/test_web_reader.py
```

### Deploy to Live GitHub 24/7 Portal:
```powershell
cd "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal"
py -3.13 deploy_github.py
```

---

## 🛡️ 5. Automated Quality & Verification Status

- **Web Reader & V8 Search Test Suite**: **66 / 66 checks passing ($100\%$ PASS rate)** (`0` Markdown leaks, `0` PUA glyphs across all 4 books, `0` foreign-script/macron leaks, `0` $\ge 4$-char Abjad consonant leaks, `0` lowercase block/`{N}` or post-sentence starts, `0` standalone `'ye'`, `0` Urdu `\u06C3` honorific leaks, `0` unwrapped inline Arabic runs across `3,130` BiDi spans, `1,885` scoped footnotes with `0` orphan refs).
- **Node.js Compilation Integrity**: `node --check` verified with `0` syntax errors across `js/search.js`, `js/app.js`, `sw.js`, and `data/library_catalog.js`.
- **Strict Zero-Music Jurisprudence**: Procedural synthetic Web Audio clicks/chimes only (`0` musical tracks).
