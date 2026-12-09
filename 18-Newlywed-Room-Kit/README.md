# 💍 Newlywed Private-Suite Master Kit (`18-Newlywed-Room-Kit`)

Markdown-first, zero-clutter suite covering **66 room-only product groups** across `12` bedroom, vanity, washroom, OTC & bedside-pantry categories (zero kitchen/cooking appliances).

## 🎯 Which File to Open & When (Only 3 Things to Know)

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| When&nbsp;You&nbsp;Want&nbsp;To... | Open&nbsp;ONLY&nbsp;This |
| :--- | :--- |
| **1. Read Full Details, Swaps & Wudu/TTC Safety** | [NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md) *(Compact 3-column Master `.md`)* |
| **2. Check Products + Prices Only (`Low → High`)** | [NEWLYWED_PRICE_SORTED_LIST.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/NEWLYWED_PRICE_SORTED_LIST.md) *(1-line-per-item Price `.md`)* |
| **3. Tick Off Items Live on Phone While Shopping** | [index.html](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/index.html) *(Mobile App with `💰 Price-Only`, `Low↔High` & `🔒 Discreet ON`)* |

</div>

*(Optional printable `.pdf`, `.docx`, and `.xlsx` exports are tucked neatly inside [`archive/`](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/18-Newlywed-Room-Kit/archive/) so the main folder stays 100% Markdown-clean.)*

## 🗂️ Clean Directory Tree

```text
18-Newlywed-Room-Kit/
├── NEWLYWED_PRIVATE_SUITE_MASTER_CHECKLIST.md  # 1. Full 12-Category Master Guide (.md)
├── NEWLYWED_PRICE_SORTED_LIST.md               # 2. Products + Price Only Low->High (.md)
├── index.html                                  # 3. Interactive Mobile Shopping App (PWA)
├── README.md                                   # Quick Navigation Hub
├── data/, icons/, manifest.json, sw.js         # Offline PWA core assets
├── src/newlywed_kit_data.py                    # Single-source product database
├── scripts/, tests/                            # Build & verification suite
└── archive/                                    # Printable .pdf, .docx & .xlsx exports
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
| **Directive 9 v2.0** | Minimum-vertical-height tables (`0` HTML break stacks, `.table-responsive`, `0` dollar-sign leaks) | ✅ Pass |

</div>
