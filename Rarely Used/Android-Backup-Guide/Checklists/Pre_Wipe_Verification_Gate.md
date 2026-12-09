# 🛡️ Pre-Wipe 50-Point Zero-Loss Verification Gate

> **Operational Directive**: Complete every single checkbox in this audit gate **BEFORE** tapping "Delete all" on your Samsung Galaxy device. If even a single item in the High-Risk category is unchecked, **HALT** the reset process immediately and resolve it.

---

## 🔐 Section 1: Master Credentials & Account Gate (Items 1–6)

- [ ] **01. Primary Google Account Password Verified**: You know the master password for your primary Google account and can log into it on your PC browser.
- [ ] **02. Google 2-Step Verification Fallback Available**: You have an alternative 2-step verification method configured (e.g., backup email or physical key) in case your phone cannot receive prompts.
- [ ] **03. Samsung Account Password Verified**: You can sign into [account.samsung.com](https://account.samsung.com) on your PC browser.
- [ ] **04. Samsung 2-Step Verification Number Active**: The recovery mobile number registered on your Samsung account matches a working physical SIM card.
- [ ] **05. Password Manager Offline Vault Safe**: Your master password for Bitwarden / 1Password / KeePass works on PC, and you have an offline encrypted export stored on your computer.
- [ ] **06. Screen Lock PIN / Password Recorded**: You have recorded your phone's current unlock PIN/password (needed to confirm account removals and factory reset).

---

## 🔑 Section 2: Two-Factor Authentication (2FA) Gate (Items 7–13)

> [!CAUTION]
> **LOCKOUT HAZARD**: Never assume 2FA tokens will restore automatically. Complete both cloud and offline steps below!

- [ ] **07. Google Authenticator Cloud Sync Verified**: Green cloud sync checkmark visible in Google Authenticator top right.
- [ ] **08. Google Authenticator Offline QR Export Photographed**: Menu -> Transfer accounts -> Export accounts -> Photographed the generated QR code using a secondary camera/phone or saved securely.
- [ ] **09. Microsoft Authenticator Cloud Backup Toggled ON**: Settings -> Cloud backup enabled, and the recovery account email is confirmed.
- [ ] **10. Microsoft Work/School (Entra ID) Audit**: You have verified backup login methods for any corporate/university accounts managed by IT.
- [ ] **11. Aegis / 2FAS / Bitwarden Authenticator Exported**: Offline encrypted JSON/backup file generated and copied directly to your PC.
- [ ] **12. Git / Cloud Dev Account Emergency Codes Saved**: 1-time emergency recovery scratch codes for GitHub, GitLab, AWS, or DigitalOcean are saved in a secure note on PC.
- [ ] **13. Cryptocurrency / Cold Wallet Seed Phrases Confirmed**: Hardware wallet seeds or non-custodial wallet recovery phrases (e.g., Metamask, Trust Wallet) are physically written on paper and NOT stored solely in phone screenshots.

---

## 💬 Section 3: Encrypted Messaging Vaults Gate (Items 14–20)

- [ ] **14. WhatsApp In-App Backup Completed Today**: Settings -> Chats -> Chat backup -> Tap "Back Up". Confirmed "Local" and "Google Drive" timestamps match current time.
- [ ] **15. WhatsApp End-to-End Encryption Password/Key Known**: You have either recorded your 64-digit encryption key or know your custom backup password.
- [ ] **16. WhatsApp Local `Databases/` Copied to PC**: Copied `Android/media/com.whatsapp/WhatsApp/Databases/msgstore.db.crypt14` (or `crypt15`) to your PC hard drive.
- [ ] **17. WhatsApp `Media/` Copied to PC**: Copied `Android/media/com.whatsapp/WhatsApp/Media/` (Images, Videos, Voice Notes, Documents) to PC.
- [ ] **18. Dual Messenger WhatsApp (If applicable)**: Extracted `DualApp/Android/media/com.whatsapp/WhatsApp/` to PC.
- [ ] **19. Signal Messenger 30-Digit Passphrase Recorded**: Signal Settings -> Chats -> Chat backups -> Recorded the 30-digit backup code in a secure note on PC.
- [ ] **20. Signal `.backup` File Copied to PC**: Copied `Download/Signal/signal-*.backup` to your PC hard drive.

---

## 🖥️ Section 4: Samsung Smart Switch PC Master Snapshot Gate (Items 21–28)

- [ ] **21. Smart Switch for Windows Installed**: Latest official Smart Switch installed and launched on Windows PC.
- [ ] **22. High-Speed USB-C Connection Established**: Phone recognized by Smart Switch; phone screen allowed USB debugging/access.
- [ ] **23. Target Drive Capacity Checked**: Target drive on PC has $\ge 150\text{ GB}$ free space.
- [ ] **24. "Select All Items" Toggled**: All categories checked (Personal Content, Home screen, Settings, Apps, Media, Samsung Notes).
- [ ] **25. Smart Switch Backup Completed 100%**: Progress bar reached 100% without fatal disconnection errors.
- [ ] **26. Samsung Notes Explicitly Verified**: Checked Smart Switch completion report confirming Samsung Notes were backed up.
- [ ] **27. Home Screen & System Settings Verified**: Backup summary confirms Wi-Fi networks, Bluetooth pairings, and launcher layout are included.
- [ ] **28. Smart Switch PC Backup Folder Inspected**: Confirmed files exist in `%USERPROFILE%\Documents\Samsung\SmartSwitch\backup\[ModelName]\`.

---

## 📂 Section 5: Raw Storage Mirroring & Unindexed Files Gate (Items 29–36)

- [ ] **29. `DCIM/` Camera Roll Mirrored**: Entire Camera folder, Screenshots, and Screen Recordings copied to PC.
- [ ] **30. `Pictures/` Mirrored**: Edited photos, social media downloads, and graphic design exports copied to PC.
- [ ] **31. `Download/` Mirrored**: Entire Downloads folder (PDFs, bank statements, APKs, invoices) copied to PC.
- [ ] **32. `Documents/` Mirrored**: All office docs, scanned PDFs, and work files copied to PC.
- [ ] **33. `Recordings/` Mirrored**: Native Samsung Voice Recorder files and Call Recordings (`.m4a`) copied to PC.
- [ ] **34. `Music/` & Audiobooks Mirrored**: Offline music tracks and playlists copied to PC.
- [ ] **35. Custom Ringtones & Notifications Mirrored**: `Ringtones/` and `Notifications/` copied to PC.
- [ ] **36. Hidden / Custom Folders Inspected**: Checked for custom directories (e.g., `Telegram/`, `Snapseed/`, `Books/`, `Fonts/`).

---

## 🔒 Section 6: Knox Vault, Secure Folder & Hardware Media Gate (Items 37–42)

- [ ] **37. Secure Folder Photos Moved Out**: Opened Secure Folder -> Gallery -> Selected photos -> "Move out of Secure Folder" (or synced to Samsung Cloud).
- [ ] **38. Secure Folder Documents Moved Out**: Moved critical docs from Secure Folder My Files to standard storage (or verified Cloud backup).
- [ ] **39. Secure Folder Notes / Memos Synced**: Confirmed sensitive notes inside Secure Folder are accounted for.
- [ ] **40. MicroSD Card Decryption Completed**: `Settings -> Security and privacy -> More security settings -> Encrypt SD card` shows unencrypted, or SD card was fully decrypted before removal.
- [ ] **41. Physical MicroSD Card Safely Removed**: Ejected the SIM/SD tray and removed the MicroSD card from the phone before the wipe.
- [ ] **42. Private Photo Vault / Calculator Hide Apps Unlocked**: Any third-party hidden media apps were unhidden and files moved to PC.

---

## 🌐 Section 7: Secondary Cloud Checkpoints & App Audit (Items 43–46)

- [ ] **43. Google Cloud Account Manual Sync Triggered**: `Settings -> Accounts and backup -> Manage accounts -> Google -> Sync now`. All icons show sync completed today.
- [ ] **44. Samsung Cloud Manual Sync Triggered**: `Settings -> Accounts and backup -> Samsung Cloud -> Sync now` for Samsung Pass, Notes, and Wi-Fi.
- [ ] **45. Chrome / Samsung Internet Bookmarks & Tabs Synced**: Bookmarks and reading lists synced to Google/Samsung accounts.
- [ ] **46. Banking / UPI Credentials Remembered**: You know your Debit card details, NetBanking username/password, and UPI MPINs to re-register apps after reset.

---

## 🚫 Section 8: Anti-FRP & Safe Reset Execution Gate (Items 47–50)

> [!IMPORTANT]
> **THE POINT OF NO RETURN**: Execute these final 4 steps immediately prior to wiping.

- [ ] **47. Google Accounts Safely Removed**: Went to `Settings -> Accounts and backup -> Manage accounts` -> Tapped all Google accounts -> **Remove account**. (Guarantees Google FRP lock will NOT trigger).
- [ ] **48. Samsung Account Safely Signed Out**: Signed out of Samsung Account in `Manage accounts`.
- [ ] **49. eSIM Retention Checked**: If using an eSIM, verified that during reset you will select **"RETAIN ESIM" / "KEEP ESIM"**.
- [ ] **50. Battery $\ge 70\%$ or Plugged into Charger**: Phone has sufficient battery to avoid shutting down mid-wipe.

---

### ✍️ Final Verification Sign-Off

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Checkpoint Auditor | Verification Date | All 50 Items Checked? | Status |
| :--- | :--- | :---: | :---: |
| **User / Engineer** | `____ / ____ / 2026` | `[ YES / NO ]` | **AUTHORIZED TO WIPE** |

</div>
