# 💍 Newlywed Private-Suite Master Kit (`18-Newlywed-Room-Kit` v1.1)

Single-source clinical, Halal/Wudu-conscious, and practical **Newlywed Room Product Suite** (`66` product groups across `12` bedroom, vanity, washroom, OTC & bedside-pantry categories; zero cooking appliances).

## 📋 Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Deliverable&nbsp;(Format) | Purpose&nbsp;&&nbsp;Scope |
| :--- | :--- |
| [Newlywed_Price_Sorted_List.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Price_Sorted_List.pdf) (`PDF` · [DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Price_Sorted_List.docx)) | Products & Prices Only (`Low → High`, 61 family-safe items + detachable private page) |
| [Newlywed_Price_Sorted_List.xlsx](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Price_Sorted_List.xlsx) (`Excel .xlsx`) | 3-tier `Low → High` tabs (`Mid-Clinical`, `Budget`, `Premium`) + `Private` tab & `SUBTOTAL` formulas |
| [NEWLYWED_PRICE_SORTED_LIST.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/NEWLYWED_PRICE_SORTED_LIST.md) (`Markdown`) | Ultra-compact single-line `Low → High` price table |
| [Newlywed_Private_Suite_Master_Guide.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Private_Suite_Master_Guide.pdf) (`PDF` · [DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Private_Suite_Master_Guide.docx)) | Full bookmarked A4 reference manual (12 categories, clinical specs, Wudu/TTC flags, 3 tiers) |
| [Newlywed_Quick_Shopping_Checklist.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Quick_Shopping_Checklist.pdf) (`PDF` · [DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Quick_Shopping_Checklist.docx)) | 2-page printable store & pharmacy tick-off checklist |
| [index.html](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/index.html) (`PWA v1.1`) | Mobile shopping app with `💰 Price-Only View`, `Low ↔ High` sort, `🔒 Discreet Mode` & WhatsApp export |
| [NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md) (`Markdown`) | Minimum-vertical-height 3-column master Markdown checklist |
| [newlywed_kit_data.py](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/src/newlywed_kit_data.py) (`Python`) | Canonical single-source database driving all outputs |

</div>

## 🗂️ Directory Tree

```text
18-Newlywed-Room-Kit/
├── README.md, NEWLYWED_PRICE_SORTED_LIST.md, NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md
├── Newlywed_Price_Sorted_List.{xlsx,pdf,docx}
├── Newlywed_Private_Suite_Master_Guide.{pdf,docx}
├── Newlywed_Quick_Shopping_Checklist.{pdf,docx}
├── index.html, manifest.json, sw.js, data/kit_data.js, icons/*.png
├── src/newlywed_kit_data.py
├── scripts/{build_all.py, md_emitter.py, pwa_builder.py, excel_builder.py, docx_pdf_builder.py}
└── tests/test_newlywed_kit.py
```

## 🚀 Quick-Start Commands

```powershell
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\18-Newlywed-Room-Kit\scripts\build_all.py"
py -3.13 -m unittest discover -s "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\18-Newlywed-Room-Kit\tests" -p "test_*.py" -v
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\scripts\optimize_all_markdown_tables.py" --apply-all
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal\deploy_github.py"
```

## ✅ Verification Gates

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Gate | Scope | Status |
| :--- | :--- | :---: |
| **JS & PWA AST** | `node --check` on `kit_data.js`, `sw.js` & `index.html` + `Price-Only` & `Discreet` guards | ✅ Pass |
| **Excel & OpenXML** | 4-tab `Low → High` `SUBTOTAL` `.xlsx` + repeating-header bookmarked A4 `.pdf`/`.docx` | ✅ Pass |
| **Directive 9 v2.0** | Minimum-vertical-height tables (`0` ` · ` stacks, `.table-responsive`, `0` dollar-sign leaks) | ✅ Pass |

</div>
