# Daily Transaction Reports (FY 2026-27)

## 1. Executive Overview

Automated, audited, and macro-hardened Excel Binary Workbook (`.xlsb`) workflow for tracking daily bill collections and advance `(Adv.)` receipts across FY 2026-27 (`April`–`March`).

- **Live Workbook**: [New (Daily) Transaction Reports 2026-27.xlsb](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/New%20(Daily)%20Transaction%20Reports%202026-27.xlsb)
- **Dataset Coverage**: 185 reporting days, **2,884** verified transactions (**2,756** regular bills + **128** advances) totaling **₹8,97,02,903** across April–November 2026, plus a ready-to-use `December` sheet and `Summary` dashboard.
- **Key Upgrades**:
  - **Auto-Import from `Rough`**: Clicking **Create Table** reads all pasted rows in `Rough` (no 80-row limit), sizes the new daily block dynamically, parses the date from `Rough!A2`, guards against duplicate same-day creation, and clears `Rough`.
  - **Dynamic `SEQUENCE()` Row Insertion**: Centralized `Workbook_SheetChange` in `ThisWorkbook` replaces 8 duplicated sheet modules, copies formatting/validation from the row above (`srRow`), updates `B<startRow>` and `=SEQUENCE(B<startRow>)`, and preserves `(Adv.)` markers.
  - **Smart Day Print & Preview**: **Print** detects the enclosing daily block (including its `(Adv.)` sub-table below the blank gap), fits to 1 page wide, and opens Print Preview.
  - **Executive `Summary` Dashboard**: Auto-refreshes on activation with KPI cards, Month-by-Month totals, PTY-wise breakdown, Recent 15 Days, and automated Data Health checks (flagging `October #2821` for review).

---

## 2. Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Deliverable | Format | Purpose &amp; Scope |
| :--- | :--- | :--- |
| [New (Daily) Transaction Reports 2026-27.xlsb](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/New%20(Daily)%20Transaction%20Reports%202026-27.xlsb) | `.xlsb` | Production workbook with `Summary`, `Rough`, `December`, `November`–`April`, and `Demo` |
| [Backup (2026-11-28)](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/Rarely%20Used/Daily-Transaction-Reports/backups/New%20(Daily)%20Transaction%20Reports%202026-27_BACKUP_2026-11-28.xlsb) | `.xlsb` | Untouched pre-repair snapshot of original workbook |
| [repair_workbook.ps1](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/Rarely%20Used/Daily-Transaction-Reports/scripts/repair_workbook.ps1) | `.ps1` | Reproducible Excel COM repair, cleanup, and `Summary` builder script |
| [verify_workbook.ps1](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/Rarely%20Used/Daily-Transaction-Reports/scripts/verify_workbook.ps1) | `.ps1` | Automated data audit + live VBA macro test suite |
| [ThisWorkbook.cls](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/Rarely%20Used/Daily-Transaction-Reports/scripts/vba/ThisWorkbook.cls) | `.cls` | Centralized `Workbook_SheetChange` and `Workbook_SheetActivate` handlers |
| [Module1.bas](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/Rarely%20Used/Daily-Transaction-Reports/scripts/vba/Module1.bas) | `.bas` | `DailyTransactionReportMacro_Optimized`, `CreateNewMonthSheet`, `RefreshSummaryDashboard` |
| [Module5.bas](file:///C:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/Rarely%20Used/Daily-Transaction-Reports/scripts/vba/Module5.bas) | `.bas` | `SelectPrint_Optimized` (smart day block + `(Adv.)` detection + Print Preview) |

</div>

---

## 3. Directory Tree

```text
Rarely Used/Daily-Transaction-Reports/
├── README.md
├── backups/
│   └── New (Daily) Transaction Reports 2026-27_BACKUP_2026-11-28.xlsb
└── scripts/
    ├── repair_workbook.ps1
    ├── verify_workbook.ps1
    └── vba/
        ├── ThisWorkbook.cls
        ├── Module1.bas
        └── Module5.bas
```

---

## 4. Quick-Start &amp; Maintenance Commands

Run the automated verification suite directly against the live workbook (non-destructive; functional macro tests execute on a temp copy):

```powershell
powershell -ExecutionPolicy Bypass -File "c:\Users\Shop PC 2\OneDrive\Desktop\Antigravity Files\Rarely Used/Daily-Transaction-Reports\scripts\verify_workbook.ps1" -TargetXlsb "c:\Users\Shop PC 2\OneDrive\Desktop\New (Daily) Transaction Reports 2026-27.xlsb"
```

---

## 5. Automated Quality &amp; Verification Status

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Check&nbsp;Category | Scope | Result |
| :--- | :--- | :--- |
| Formula &amp; Spill Integrity | All 12 sheets (`Summary`, `December`, `November`–`April`, `Demo`, `Rough`) | **0 errors** |
| Numeric `Amount` Compliance | All 2,884 historical transactions (6 combined-bill texts converted to formulas; 1 `'---'` cleared) | **0 non-numeric** |
| `B`-Column &amp; `SEQUENCE()` Sync | All daily &amp; `(Adv.)` blocks across April–November | **0 mismatches** |
| Layout, `FreezePanes` &amp; Print Fit | `Summary` (1-page Landscape, full audit cols), all month sheets (`SplitRow=2`, `FitToPagesWide=1`), `Rough` (`V2:AA81` preserved without `0`s) | **Verified (PDF + COM)** |
| Orphaned Metadata &amp; `Demo` Tails | Connections (`Query - Table1`), `FormatConditions`, bottom `Demo` blocks | **Removed** |
| Functional VBA Macro Tests | `Create Table` (auto-import from `Rough`) + `Workbook_SheetChange` (`C` row insertion) | **Passed** |

</div>
