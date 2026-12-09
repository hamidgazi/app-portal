# 🧬 Human Nutrition Encyclopedia (`10-Nutrition-Encyclopedia`)

## 1. 🎯 Project Purpose & Executive Overview

`10-Nutrition-Encyclopedia` is an authoritative, evidence-based **Human Nutrition Encyclopedia** engineered as a unified **Tri-Format Production Suite** (Interactive Offline AMOLED PWA + Master Markdown Encyclopedia + ISO A4 Mixed-Orientation Print Monograph).

Every nutrient monograph, dosage limit, blood biomarker, and dietary ranking is cross-referenced against **two authoritative clinical standards**:
- **Indian ICMR-NIN RDA / EAR (2020/2024 Standards)** across Adult Male, Adult Female, Child (7–9 yrs), Adolescent (13–15 yrs), Pregnancy, Lactation, and Senior (60+) life stages.
- **Global NIH / IOM / EFSA Optimal Functional Targets & Tolerable Upper Limits (UL)** paired with `[Lab-Guided / Medical Supervision]` clinical repletion protocols.

All **300+ Indian food rankings** across **42 nutrients and conditionally essential bioactives** are categorized strictly by **`Veg`** (Plant + Dairy), **`Egg`** (Eggetarian), and **`Halal Non-Veg`** (Halal Fish, Poultry, Mutton, Organ Meats), complete with household Indian serving sizes (`katori`, `tbsp`, `roti`), per-100g comparisons, `₹` cost ratings, and anti-nutrient preparation instructions.

---

## 2. 📦 Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Deliverable | Format | Link | Scope & Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Nutrition PWA Cockpit (`v1.2.0`)** | Offline PWA (`HTML5`) | [index.html](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/index.html) | AMOLED `#000000` 7-tab cockpit organized by **Part I (Knowledge: Explorer, RDA Calc, Blood Labs & HOMA-IR)** ↔ **Part II (Practical: Bioavailable-Ranked Foods w/ Decoy Alerts & Top 15 Shortcut, Levels 0–3 & Dependency Chains, 24h Clock & 3-Tier Supplement Side Effects + UL Guard)** with direct Modal cross-jumps. |
| **Unified 2-Part Master Manual** | Markdown (`GFM`, `355 KB`) | [HUMAN_NUTRITION_MASTER_MANUAL.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/HUMAN_NUTRITION_MASTER_MANUAL.md) | Cleanly deduplicated, 184-cross-linked Master Reference combining **Part I** (42 Nutrient Knowledge Monographs, RDAs, Functional Blood Labs, Synergies, Drug Depletions, Culinary Chemistry & Facts/Mistakes) + **Part II** (Levels 0–3, 6 Chains, 4-Week Ramp, Top 15 Power Foods, Balanced Thali Plans, 42 Ranked Indian Food Lists, 3-Tier Supplement Side Effects & Daily Checklist). |
| **Unified Print Manual (`97 pp` A4 PDF)** | ISO A4 PDF (`210×297 / 297×210`) | [Human_Nutrition_Master_Manual_A4.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/Human_Nutrition_Master_Manual_A4.pdf) | Mixed Portrait + Landscape Word COM publication with **105 clickable Page 2–5 TOC entries**, **133 PDF outline bookmarks**, and clickable internal **Part I ↔ Part II Word hyperlinks**. |
| **Unified Word Source (`.docx`)** | OpenXML Source (`298 KB`) | [Human_Nutrition_Master_Manual_A4.docx](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/Human_Nutrition_Master_Manual_A4.docx) | Editable native Word source compiled with 2-pass Bookmark pre-registration, Bold-Aware DXA tables & repeating headers. |
| **Zero-CORS Data Bundle** | JavaScript (`JSON`, `501 KB`) | [data/nutrition_db.js](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/data/nutrition_db.js) | Single-source-of-truth dataset powering offline `file:///` and PWA execution with zero network dependency. |
| **Windows Quick Launcher** | Batch Launcher | [OPEN_ENCYCLOPEDIA.bat](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/OPEN_ENCYCLOPEDIA.bat) | 1-click desktop launch of the offline PWA cockpit. |
| **Superseded Split Archive** | Legacy Archive | [archive/](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/10-Nutrition-Encyclopedia/archive/) | Preserves pre-merge individual split manuals (`MASTER_NUTRITION_ENCYCLOPEDIA.*`, `FOOD_AND_SUPPLEMENT_ACTION_PLAYBOOK.*`, `DAILY_NUTRITION_CHEATSHEET.md`). |

</div>

---

## 3. 🗂️ Annotated Directory Tree

```text
10-Nutrition-Encyclopedia/
├── README.md                                   # Executive project hub & quick-start guide
├── index.html                                  # Offline 7-tab AMOLED clinical PWA (Part I ↔ Part II)
├── manifest.json                               # W3C PWA manifest (maskable safe-zone icons)
├── sw.js                                       # Network-First HTML + Cache-First asset SW (v1.2.0)
├── OPEN_ENCYCLOPEDIA.bat                       # Windows 1-click browser launcher
├── HUMAN_NUTRITION_MASTER_MANUAL.md            # Unified 2-Part Master Manual (Knowledge + Practical)
├── Human_Nutrition_Master_Manual_A4.docx       # Unified ISO A4 OpenXML source
├── Human_Nutrition_Master_Manual_A4.pdf        # Unified 2-Pass Word COM ISO A4 PDF (97 pp)
├── archive/                                    # Legacy split editions archived post-merge
├── data/
│   └── nutrition_db.js                         # Zero-CORS canonical JSON dataset (501 KB)
├── icons/
│   ├── icon.svg                                # AMOLED botanical-molecular crest SVG
│   ├── icon-192.png                            # Rasterized 192×192 maskable PNG
│   └── icon-512.png                            # Rasterized 512×512 maskable PNG
└── scripts/
    ├── data_macros_vitamins.py                 # 6 Macros/Hydration + 13 Essential Vitamins
    ├── data_minerals_bioactives.py             # 15 Minerals + 8 Conditionally Essential Bioactives
    ├── data_clinical_layers.py                 # Labs, Symptoms, Synergies, Drugs, Gems, Thalis
    ├── data_playbook_layers.py                 # Levels 0–3, Dependency Chains, Food Ranks & Rescue
    ├── nutrition_data.py                       # Unified schema validator & exporter
    ├── build_encyclopedia.py                   # Compiles nutrition_db.js + Unified 2-Part Manual
    ├── sanitize_guide.py                       # XML/Unicode/LaTeX hygiene sanitizer
    ├── optimize_table_widths.py                # ISO A4 Bold-Aware DXA width calculator
    ├── build_publication.py                    # ISO A4 OpenXML + Cross-Link PDF compiler (--merged)
    ├── generate_icons.py                       # Supersampled Pillow PNG icon generator
    └── audit_encyclopedia.py                   # Full CI verification suite (22 passed, 0 failed)
```

---

## 4. ⚡ Quick-Start & Maintenance Commands

```powershell
Set-Location "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\10-Nutrition-Encyclopedia"

# 1. Regenerate Zero-CORS JS bundle & Markdown Encyclopedia from canonical Python data
py -3.13 scripts/build_encyclopedia.py

# 2. Sanitize markup & rebuild Unified 2-Part ISO A4 DOCX + 2-Pass Word COM PDF
py -3.13 scripts/sanitize_guide.py
py -3.13 scripts/build_publication.py --merged

# 3. Run full automated QA audit (JS syntax, DOM parity, MD hygiene, ISO A4 PDF checks)
py -3.13 scripts/audit_encyclopedia.py

# 4. Sync & deploy live to GitHub Pages App Portal
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal\deploy_github.py"
```

---

## 5. ✅ Automated Quality & Verification Status

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Verification&nbsp;Check | Scope&nbsp;/&nbsp;Target | Outcome | Status |
| :--- | :--- | :--- | :---: |
| **Canonical Data Integrity** | `42` Nutrients, `4` Levels, `6` Chains, `15` Power Foods, `42` Supplement Rescue profiles | Schema & Veg/Egg/Halal Non-Veg complete | 🟢 Pass |
| **JS Compilation (`node`)** | `index.html`, `data/nutrition_db.js`, `sw.js` | 0 syntax errors | 🟢 Pass |
| **DOM ID & Offline Gate** | All `55` `getElementById()` refs + 0 external CDNs | 100% matched & offline | 🟢 Pass |
| **Directive 7 Zero-Music** | Web Audio procedural SFX only | 0 music assets | 🟢 Pass |
| **Directive 9 & Cross-Links** | `.table-responsive` (`103` tables), `0` raw LaTeX, `<=38` char ASCII, **`184` valid internal links** | 100% compliant | 🟢 Pass |
| **ISO A4 PDF Gate (`pymupdf`)** | Unified Manual (`97 pp`, `133` bookmarks, `105` TOC entries, `0` leaked `#slug` tokens) | `22 passed, 0 failed` | 🟢 Pass |

</div>
