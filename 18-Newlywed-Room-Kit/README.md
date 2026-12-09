# 💍 Newlywed Private-Suite Master Kit (`18-Newlywed-Room-Kit` v1.0)

Single-source clinical, Halal/Wudu-conscious, and practical **Newlywed Private-Suite Product Master Checklist & Mobile Shopping PWA** covering **66 curated product groups** across **12 bedroom, dressing-vanity, attached-washroom, OTC-pharmacy, and bedside-pantry categories** (strictly excluding kitchen/cooking appliances).

---

## 📋 Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Deliverable&nbsp;Name | Format | Description |
| :--- | :---: | :--- |
| [Newlywed_Price_Sorted_List.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Price_Sorted_List.pdf) | A4 PDF & Word (`.docx`) | **Products & Prices Only (`Low → High`)**: Clutter-free 4-column price ranking (`#`, `Product + Qty`, `Brand Pick`, `Price`) with 61 family-safe items on Pages 1–2 and a detachable private final page ([DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Price_Sorted_List.docx)). |
| [Newlywed_Price_Sorted_List.xlsx](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Price_Sorted_List.xlsx) | Excel Workbook (`.xlsx`) | **3-Tier Sortable Price Workbook**: Separate `Low → High` tabs for `Mid-Clinical`, `Smart Budget`, and `Premium Trousseau` + separate `Private Items` tab with live `SUBTOTAL` formulas. |
| [NEWLYWED_PRICE_SORTED_LIST.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/NEWLYWED_PRICE_SORTED_LIST.md) | Markdown Price Table | Clean 4-column `Low → High` price-sorted Markdown table. |
| [Newlywed_Private_Suite_Master_Guide.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Private_Suite_Master_Guide.pdf) | Bookmarked A4 PDF | **Complete Executive Reference Manual**: Full 12-category guide with clinical specs, skin/hair swaps, Halal/Wudu & TTC safety flags, 3-tier Indian brand tables, Red-Flag Blacklist, and PDF outline bookmarks ([DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Private_Suite_Master_Guide.docx)). |
| [Newlywed_Quick_Shopping_Checklist.pdf](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Quick_Shopping_Checklist.pdf) | Printable A4 PDF (`.docx` also included) | **Compact Store & Pharmacy Print-and-Tick Sheet**: Concise 66-item tick-off shopping checklist grouped by category ([DOCX](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/Newlywed_Quick_Shopping_Checklist.docx)). |
| [index.html](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/index.html) | HTML5 PWA (v1.1) | **Interactive Mobile Shopping Checklist App**: 1-tap **`💰 Price-Only View`** (`Low ↔ High` across all 3 tiers), **Discreet Mode** privacy shield, `Shared / Bride / Groom` filters, live `₹` calculator, and WhatsApp export. |
| [NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md) | Markdown Guide | Responsive Markdown full reference edition. |
| [newlywed_kit_data.py](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/src/newlywed_kit_data.py) | Python Single-Source | Canonical single-source dataset driving Excel, DOCX, PDF, Markdown, and PWA outputs. |

</div>

---

## 🗂️ Annotated Directory Tree

```text
18-Newlywed-Room-Kit/
├── README.md                                       # Executive navigation hub
├── NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md      # Complete 12-category reference checklist
├── index.html                                      # Offline-first mobile shopping checklist PWA
├── manifest.json                                   # WebAPK manifest with maskable icons
├── sw.js                                           # Navigation cache-first offline Service Worker
├── data/
│   └── kit_data.js                                 # Compiled zero-CORS product catalog bundle
├── icons/
│   ├── icon-192.png                                # Android WebAPK 192x192 icon
│   ├── icon-512.png                                # Android WebAPK 512x512 splash icon
│   └── apple-touch-icon.png                        # iOS Safari 180x180 touch icon
├── src/
│   └── newlywed_kit_data.py                        # Single-source canonical data module
├── scripts/
│   ├── md_emitter.py                               # Markdown & README compiler
│   ├── pwa_builder.py                              # PWA, Service Worker & PNG icon builder
│   └── build_all.py                                # Master single-command build pipeline
└── tests/
    └── test_newlywed_kit.py                        # Automated dataset, JS AST, Discreet Mode & Directive 9 tests
```

---

## 🚀 Quick-Start & Maintenance Commands

```powershell
# 1. Rebuild Markdown guide, README, zero-CORS JS bundle, icons & PWA
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\18-Newlywed-Room-Kit\scripts\build_all.py"

# 2. Run automated verification suite (dataset rules, node --check, Discreet Mode, Directive 9)
py -3.13 -m unittest discover -s "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\18-Newlywed-Room-Kit\tests" -p "test_*.py" -v

# 3. Verify Directive 9 responsive Markdown tables across workspace
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\scripts\optimize_all_markdown_tables.py" --dry-run

# 4. Sync Master App Portal & deploy 24/7 live to GitHub Pages
py -3.13 "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Common-Resources\App-Portal\deploy_github.py"
```

---

## ✅ Automated Quality & Verification Status

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Verification&nbsp;Gate | Scope | Status |
| :--- | :--- | :---: |
| **JavaScript AST Compilation** | `node --check` on `data/kit_data.js`, `sw.js`, and extracted `<script>` blocks in `index.html` | ✅ Verified |
| **Discreet Mode & Scope Guard** | Default privacy shield hides Intimate/Family-Planning items; 0 kitchen cooking appliances in dataset | ✅ Verified |
| **Directive 9 Responsive Tables** | 100% `<div class="table-responsive">` touch wrappers, `&nbsp;` header tokens, 0 raw dollar-sign math leaks | ✅ Verified |
| **Directive 5 & 7 Mobile UX** | Isolated `try/catch` bootloaders, `>= 48px` touch targets, procedural Web Audio micro-clicks (0 music) | ✅ Verified |

</div>
