# 🩺 Clinical Dermatology, Trichology & ENT Suite (`09-Dermatology-Health-Guide` v2.0)

Single-source, evidence-tiered clinical dermatology, trichology, ENT, and systemic metabolic reference system compiled from canonical Python knowledge modules (`src/*.py`) into synchronized **Markdown guides**, an **offline PWA (`index.html`)**, **OpenXML A4 DOCX + bookmarked PDF volumes**, and a **1-page Doctor Visit Handover Sheet**.

---

## 📋 Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| File&nbsp;Name | Format | Scope & Description |
| :--- | :---: | :--- |
| [index.html](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/index.html) | HTML5 PWA (168 KB) | **Unified Suite v2.0**: 3-Hub layout (Personal Protocols, Clinical Compendia, Smart Tracker & Calculators), AMOLED Dark + Clinical Light themes, 5-slot mobile bottom dock, Day-of-Week Smart Tracker, Otrivin 3-night safety counter, HOMA-IR / Isotretinoin / Elasticity calculators, full-text jump search, and 1-page `@media print` Doctor Sheet. |
| [MASTER_DERMATOLOGY_PROTOCOL.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/MASTER_DERMATOLOGY_PROTOCOL.md) | Markdown + DOCX + PDF | Sections 1–8 covering Exfoliative Cheilitis, *Malassezia* Bacne & Hyperhidrosis, Weight-Neutral Acanthosis Nigricans, Perianal Cleft (`Sudocrem` 15.25% vs unscented 40% ZnO & 100% Lyocell), Elasticity-Gated Trichology, 45° Sterile Sinus Rinse vs Mygind Drops + Halitosis, Pruned Vitality Tiers, and Labs/Rx. |
| [DAILY_REGIMEN_AND_ACTION_TRACKER.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/DAILY_REGIMEN_AND_ACTION_TRACKER.md) | Markdown + DOCX + PDF | Separated Core Daily vs Mon–Sun Rotating Actives vs Acute ENT Flare checklists, 12-week milestones, weight-neutral glycemic sequencing, and Clinic Handover summary. |
| [MASTER_FACIAL_REMEDIES_CREAMS_MEDICINES_COMPENDIUM.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/MASTER_FACIAL_REMEDIES_CREAMS_MEDICINES_COMPENDIUM.md) | Markdown + DOCX + PDF | Dual India/Global facial formulary across 8 clinical categories, *Level 10* **4-Phenotype Dark Circles Algorithm**, **UV/HEV Blue-Light Filters**, **Active Clash Matrix**, *Skinlite* TSDF steroid-abuse guardrails, and 15 gems. |
| [ISOTRETINOIN_MASTER_CLINICAL_GUIDE.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/ISOTRETINOIN_MASTER_CLINICAL_GUIDE.md) | Markdown + DOCX + PDF | 13-cis-retinoic acid mechanisms, 40–90 kg dosing table (`120/150/220 mg/kg`), AAD 2024 labs + monthly pregnancy prevention, `20 g` fat rule, drug/waxing bans, and 15 pro secrets. |
| [ALLOPATHY_VS_AYURVEDA_VS_HOMEOPATHY_COMPARATIVE_GUIDE.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/ALLOPATHY_VS_AYURVEDA_VS_HOMEOPATHY_COMPARATIVE_GUIDE.md) | Markdown + DOCX + PDF | Grade A–F clinical comparison scorecard, *JAMA/Lancet* ICP-MS *Bhasma* heavy-metal audit, illegal Class-I steroid cream audit, Avogadro `10⁻⁶⁰` analysis, and 12 clinical pearls. |
| [COMPLETE_DERMATOLOGY_AND_ENT_MASTER_MANUAL.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/COMPLETE_DERMATOLOGY_AND_ENT_MASTER_MANUAL.pdf) | A4 PDF / DOCX | Combined 5-volume master reference publication with cover contents table and PDF outline bookmarks. |
| [DOCTOR_VISIT_HANDOVER_SHEET.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/09-Dermatology-Health-Guide/DOCTOR_VISIT_HANDOVER_SHEET.pdf) | A4 PDF / DOCX | Single-page executive clinic handover sheet with fasting lab orders, differentials, and contraindication notes. |

</div>

---

## 🗂️ Directory Tree

```text
09-Dermatology-Health-Guide/
├── README.md
├── index.html, manifest.json, sw.js
├── MASTER_DERMATOLOGY_PROTOCOL.{md,docx,pdf}
├── DAILY_REGIMEN_AND_ACTION_TRACKER.{md,docx,pdf}
├── MASTER_FACIAL_REMEDIES_CREAMS_MEDICINES_COMPENDIUM.{md,docx,pdf} (Master_*.{docx,pdf})
├── ISOTRETINOIN_MASTER_CLINICAL_GUIDE.md & Isotretinoin_Master_Clinical_Guide.{docx,pdf}
├── ALLOPATHY_VS_AYURVEDA_VS_HOMEOPATHY_COMPARATIVE_GUIDE.md & Allopathy_*.{docx,pdf}
├── COMPLETE_DERMATOLOGY_AND_ENT_MASTER_MANUAL.{docx,pdf}
├── DOCTOR_VISIT_HANDOVER_SHEET.{docx,pdf}
├── src/
│   ├── clinical_core.py
│   ├── tracker_data.py
│   ├── facial_formulary_data.py
│   ├── isotretinoin_data.py
│   └── comparative_data.py
├── scripts/
│   ├── build_all.py
│   ├── md_emitter.py
│   ├── pwa_builder.py
│   └── docx_pdf_builder.py
├── tests/
│   └── test_clinical_suite.py
└── archive/
```

---

## 🚀 Quick-Start Build & Verification Commands

```powershell
# 1. Single-source full build (Markdown + PWA + node --check + 7 DOCX/PDF via Word COM)
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\09-Dermatology-Health-Guide\scripts\build_all.py"

# 2. Full automated clinical, PDF & headless Edge CDP test suite
py -3.13 -m unittest discover -s "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\09-Dermatology-Health-Guide\tests" -p "test_*.py" -v

# 3. Directive 9 responsive Markdown table verifier
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\scripts\optimize_all_markdown_tables.py" --dry-run

# 4. Sync App Portal & Deploy 24/7 to GitHub Pages
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal\deploy_github.py"
```

---

## 📊 Verification Status

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Check&nbsp;Category | Verification&nbsp;Gate | Pass&nbsp;Criteria |
| :--- | :--- | :--- |
| **JS & PWA Integrity** | `node --check` + Service Worker + Manifest | 0 syntax errors in `index.html`, `sw.js`, `doc_viewer.html` |
| **Markdown & Directive 9** | `optimize_all_markdown_tables.py --dry-run` + Suite `test_02` | 100% `.table-responsive` coverage, 0 raw `$`, `<=38` char portrait flows |
| **PDF Quality Gate** | `PyMuPDF` (`fitz`) page & leak inspection | 0 blank pages, concise `<=2` pg handover, 0 leaked tokens |
| **Browser Geometry & UI** | Headless Edge CDP (`1280×800` & `360×800`) | 0 console exceptions, 0 overflow (`scrollWidth <= innerWidth`), live calculators & clean `doc_viewer.html` |

</div>
