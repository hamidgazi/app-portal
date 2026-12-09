# 🚀 Post-Reset Clean Restoration Roadmap

> **Restoration Principle**: Restoring an Android device in the wrong sequence (such as installing WhatsApp before copying its local database, or launching banking apps without an active SIM) causes data overwrite errors, failed cloud syncs, and redundant SMS OTP loops. Follow this strict chronological sequence to achieve a pristine, 100% complete restoration.

---

## 🗺️ Chronological Restoration Execution Flow

```mermaid
flowchart TD
    S1["Phase 1: First-Boot Out-of-the-Box Wizard"]
    S2["Phase 2: Samsung Smart Switch PC Master Restore"]
    S3["Phase 3: Raw Storage Tree File Restoral (PC to Phone)"]
    S4["Phase 4: Pre-Launch WhatsApp & Signal Database Placement"]
    S5["Phase 5: 2FA Authenticator Vault Reactivation"]
    S6["Phase 6: Banking, UPI & Financial Re-authentication"]
    S7["Phase 7: System Settings & Biometric Calibration"]
    S8["Phase 8: Final Zero-Loss Audit & Signoff"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8
```

---

## Phase 1: First-Boot Out-of-the-Box Wizard

1. **Power On**: Turn on the phone and wait for the "Welcome" / "Start" screen.
2. **Language & Region**: Select your language and agree to essential End User License agreements.
3. **Wi-Fi Connection**: Connect to your fast home/work Wi-Fi network.
4. **Copy Apps & Data Prompt**:
   - The screen will ask: *"Copy apps & data from another device or cloud?"*.
   - **Select "Don't copy"**.
   - *Rationale*: We are executing a bit-accurate PC restore via Samsung Smart Switch. Restoring from Google Cloud simultaneously will cause duplicate downloads, background throttles, and conflicting app configurations.
5. **Google Account Sign-In**:
   - Sign into your primary Google Account (`username@gmail.com` + password).
   - Complete 2-step verification using your backup recovery method or SMS OTP.
6. **Samsung Account Sign-In**:
   - Sign into your Samsung Account to re-enable Samsung Cloud, Samsung Pass, and Galaxy Store.
7. **Protect Your Phone**:
   - Set up your Lock Screen PIN or Password and register your primary Fingerprint.
8. **Finish Setup**: Complete the remaining wizard prompts to land on the default One UI Home Screen.

---

## Phase 2: Samsung Smart Switch PC Master Restore

1. Connect the phone to your Windows PC using the certified high-speed USB-C cable.
2. Launch **Samsung Smart Switch** on your PC.
3. On your phone screen, tap **Allow** when prompted: *"Allow access to phone data?"*.
4. On the PC Smart Switch window, click **Restore**.
5. Smart Switch displays your most recent PC backup.
6. Click **Restore now** (or customize items to restore):
   - ✅ Calling & Contacts
   - ✅ Messages (SMS & MMS)
   - ✅ Samsung Notes & Voice Memos
   - ✅ Clock Alarms & Reminders
   - ✅ Home Screen (Icon grid, wallpaper, and widget placements)
   - ✅ System Settings (Saved Wi-Fi passwords, Bluetooth pairings, Sound profiles)
   - ✅ Applications (Installs app packages with prior preferences)
7. Keep the cable plugged in until Smart Switch displays:
   *"Restoration completed successfully"*.
8. Unplug the cable. Allow your phone 5–10 minutes to finish background indexing and installing queued APKs.

---

## Phase 3: Raw Storage Tree File Restoral (PC to Phone)

1. Reconnect your phone to your Windows PC via USB-C.
2. Set USB mode to **Transferring files (MTP)**.
3. Open Windows File Explorer and navigate to your PC raw backup folder:
   ```
   C:\Users\Shop PC 2\OneDrive\Desktop\Phone_Full_Raw_Backup_2026\
   ```
4. Copy your personal folders back to `Internal storage\`:
   - **`Download/`**: Copy back your documents, invoices, APKs, and bank statements.
   - **`Documents/`**: Copy back your work files, office docs, and scans.
   - **`Recordings/`**: Copy back your native voice memos and call recordings into `Internal storage\Recordings\`.
   - **`DCIM/` & `Pictures/`**: Copy back any custom photo albums, screenshots, or wallpaper folders.
   - **`Ringtones/` & `Notifications/`**: Copy back your custom ringtones and alert tones.

---

## Phase 4: Pre-Launch WhatsApp & Signal Database Placement

> [!CRITICAL]
> **Strict Rule**: The physical database folders **MUST** exist on your phone before you open WhatsApp or Signal for the first time! If you open the apps first, they will create empty directories and ignore your local backup!

### 4.1 WhatsApp Local Restoration
1. On your PC, navigate into your raw WhatsApp backup folder.
2. On your phone (via PC File Explorer), go to:
   ```
   Internal storage\Android\media\com.whatsapp\
   ```
   *(If `com.whatsapp` does not exist, right-click and create a folder named `com.whatsapp`).*
3. Copy your backed-up `WhatsApp` folder into `com.whatsapp\`.
4. The final path structure must look exactly like this:
   ```
   Internal storage\Android\media\com.whatsapp\WhatsApp\Databases\msgstore.db.crypt14
   Internal storage\Android\media\com.whatsapp\WhatsApp\Media\
   ```
5. On your phone, install **WhatsApp** from Google Play Store or Galaxy Store.
6. **BEFORE opening WhatsApp**, go to:
   `Settings -> Apps -> WhatsApp -> Permissions` -> Grant **Photos and videos**, **Music and audio**, and **Contacts**.
7. Launch WhatsApp -> Select Language -> Agree and continue.
8. Enter your phone number -> Verify via SMS OTP.
9. WhatsApp will search local storage and display:
   **"Local backup found (Today, [Time], [Size])"**.
10. Tap **Restore**. Enter your 64-digit key or password if prompted.
11. Wait for message decryption to hit 100%. All chats, media, starred messages, and groups are restored!

### 4.2 Signal Local Restoration
1. Copy your saved `signal-*.backup` file from PC to:
   ```
   Internal storage\Download\Signal\
   ```
2. Install **Signal** from Google Play Store.
3. Launch Signal -> Tap **Transfer or restore account** -> Tap **Restore from backup**.
4. Choose the `signal-*.backup` file from `Download/Signal/`.
5. Enter the **30-digit Passphrase** you recorded during Phase 2.
6. Tap **Restore**. All messages and attachments will decrypt seamlessly.

---

## Phase 5: 2FA Authenticator Vault Reactivation

### 5.1 Google Authenticator
- **Method A (Cloud Sync)**: Open Google Authenticator. Because you signed into your Google account during the setup wizard, all your TOTP accounts will sync down automatically.
- **Method B (Offline QR Hardcopy Fallback)**: If an account is missing, tap Menu -> **Transfer accounts** -> **Import accounts** -> Point your camera at the photographed QR code on your secondary screen/printout. All codes populate in 1 second.

### 5.2 Microsoft Authenticator
- Open Microsoft Authenticator.
- On the welcome screen, tap **Begin recovery** at the bottom (do not tap "Scan QR code" or "Add account").
- Sign in with your personal recovery Microsoft account (`@outlook.com`).
- Verify your identity. All your stored 2FA tokens will restore.

### 5.3 Aegis / 2FAS / Bitwarden
- Copy the encrypted `.json` or `.2fas` export file from PC to phone storage.
- Open Aegis/2FAS -> Settings -> **Import** -> Select file -> Enter your decryption passphrase.

---

## Phase 6: Banking, UPI & Financial Re-authentication

1. **Verify Physical SIM**: Ensure your SIM card is active, shows cellular signal, and has an active outgoing SMS pack.
2. **Re-register UPI Apps (PhonePe, Google Pay, Paytm)**:
   - Open app -> Allow SMS and Phone permissions.
   - Select your registered SIM slot -> Allow the app to send the carrier verification SMS.
   - Enter your existing bank account UPI PIN.
3. **Re-register Mobile Banking Apps (HDFC, SBI, ICICI, Chase, BoA, etc.)**:
   - Complete device registration via SMS OTP or NetBanking password.
   - Enter your Debit Card details or ATM PIN if requested for hardware binding.
   - Re-enable **Biometric / Fingerprint Login** in app security settings.

---

## Phase 7: System Settings & Biometric Calibration

1. **Re-insert MicroSD Card**:
   - Re-insert your physical MicroSD card into the SIM/SD tray.
   - Open **My Files** -> Confirm that the SD card is detected and all files are readable.
2. **Configure Samsung Secure Folder**:
   - Go to `Settings -> Security and privacy -> Secure Folder` -> Set up PIN/Biometrics.
   - If you moved files out of Secure Folder earlier, select them in Gallery / My Files and choose **Move to Secure Folder**.
3. **Configure Samsung Pass & Autofill**:
   - Go to `Settings -> General management -> Passwords, passkeys, and autofill`.
   - Set Preferred service to **Samsung Pass** or your password manager (Bitwarden / Google).
4. **Bluetooth Re-pairing**:
   - Turn on Bluetooth. Check paired devices (Smart Switch restores saved pairings, but you may need to tap your earbuds/smartwatch to re-authorize connection).

---

## Phase 8: Final Zero-Loss Audit & Signoff

Verify these counts against your pre-reset notes:

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Data Asset | Verification Method | Target Status |
| :--- | :--- | :---: |
| **Contacts** | Open Contacts App | Full contact list present |
| **Call Logs** | Open Phone App -> Recents | Complete call history intact |
| **SMS Messages** | Open Messages App | All SMS threads & OTPs restored |
| **Samsung Notes** | Open Samsung Notes App | 100% notes & drawings intact |
| **Gallery Photos** | Open Gallery -> Albums | Camera roll, screenshots, albums intact |
| **WhatsApp Chats** | Open WhatsApp | All conversations, media & voice notes intact |
| **2FA Authenticators**| Open Authenticator Apps | All codes generating valid 6-digit TOTP tokens |
| **Downloads / Docs**| Open My Files -> Downloads | All personal PDFs and files accessible |

</div>

🎉 **Restoration Complete! Your Samsung Galaxy device is fully restored with zero data loss.**
