# Surah Al-Mulk (سورة الملك) — 30-Day Hifz Studio & Playbook

A mobile-first, 100% offline-capable Hifz training system specifically engineered for a **moderate Indo-Pak Arabic reader** dedicating **15–25 minutes right before sleep** (the Prophetic Sunnah anchor for Surah Al-Mulk) over **30 days**.

## Deliverables Catalog

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| File | Format | Purpose |
| :--- | :--- | :--- |
| [index.html](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/19-Surah-Mulk-Hifz/index.html) (`PWA`) | Interactive HTML | AMOLED Night Hifz Studio with 20-min timer, Al-Husary audio loops, 5-Act Mind Map, Blur Recall Lab & 30-day tracker. |
| [SURAH_MULK_30_DAY_HIFZ_PLAYBOOK.md](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/19-Surah-Mulk-Hifz/SURAH_MULK_30_DAY_HIFZ_PLAYBOOK.md) (`MD`) | Master Handbook | Complete 30-day curriculum, Unicode 5-Act Mind Map, 20-min nightly ritual, Mutashabihat traps & 30-ayah Indo-Pak study cards. |
| [mulk_data.js](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/19-Surah-Mulk-Hifz/data/mulk_data.js) (`JS`) | Data Bundle | Zero-CORS single-source data for all 30 ayahs extracted directly from `01-Quran-Deep-Analyzer/data/surahs/067.json`. |
| [verify_app.py](file:///c:/Users/Shop%20PC%202/OneDrive/Desktop/Antigravity%20Files/19-Surah-Mulk-Hifz/tests/verify_app.py) (`PY`) | Automated QA | Validates all `<script>` syntax via `node --check`, DOM ID wiring, 30-ayah integrity, and Markdown table hygiene. |

</div>

## Annotated Directory Tree

```text
19-Surah-Mulk-Hifz/
├── README.md                              # Project hub and quick-start guide
├── SURAH_MULK_30_DAY_HIFZ_PLAYBOOK.md     # Complete 30-day Hifz teacher handbook & mind map
├── index.html                             # Interactive Mobile Hifz Studio PWA
├── manifest.json                          # PWA manifest for home-screen install
├── sw.js                                  # Offline Service Worker
├── css/
│   └── style.css                          # AMOLED Night + Daylight Mushaf styling
├── js/
│   └── app.js                             # Fault-tolerant studio logic, audio loops & blur recall
├── data/
│   └── mulk_data.js                       # Canonical Surah 67 Indo-Pak data + 30-day schedule
├── fonts/                                 # Local Indo-Pak (AlQalam), Waqf (AlMushaf) & Urdu fonts
├── icons/                                 # App icons
└── tests/
    └── verify_app.py                      # Automated verification suite
```

## Quick-Start & Verification Commands

- **Run Automated Verification:**
  ```powershell
  py -3.13 19-Surah-Mulk-Hifz/tests/verify_app.py
  ```
- **Sync & Deploy to Live App Portal:**
  ```powershell
  py -3.13 Common-Resources/App-Portal/deploy_github.py
  ```

## Automated Quality & Verification Status

- Verified with `node --check` across `data/mulk_data.js` and `js/app.js` (0 syntax errors).
- Audited Markdown tables (`Avg Lines/Row: 1.56 <= 2.2`, zero non-scriptural `<br>` bloat).
- Validated 30/30 ayahs and 30/30 schedule days against `01-Quran-Deep-Analyzer/data/surahs/067.json`.
