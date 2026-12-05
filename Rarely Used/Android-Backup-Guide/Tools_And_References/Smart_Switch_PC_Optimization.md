# ⚙️ Samsung Smart Switch PC & Windows Optimization Guide

This reference engineering guide documents system configuration, driver troubleshooting, storage path management, and PowerShell verification scripts for running Samsung Smart Switch and raw MTP backups on a Windows 10/11 workstation.

---

## 1. Official Samsung Software & Drivers Setup

### 1.1 Downloading Samsung Smart Switch for Windows
- **Official Download**: [samsung.com/us/support/owners/app/smart-switch](https://www.samsung.com/us/support/owners/app/smart-switch)
- Smart Switch automatically bundles the **SAMSUNG Mobile USB Composite Device** driver.

### 1.2 Verifying Samsung USB Drivers in Windows Device Manager
If Smart Switch fails to detect your phone or gets stuck on *"Connecting..."*:
1. Press `Win + X` -> Click **Device Manager**.
2. Look under:
   - **Universal Serial Bus controllers**: Should display `SAMSUNG Mobile USB Composite Device`.
   - **Portable Devices**: Should display your phone model (e.g., `Galaxy S23` or `Galaxy A54`).
3. If an exclamation mark `⚠️` appears:
   - In Smart Switch for PC, click the **Three Dots / Settings** (top right) -> Click **Reinstall device driver**.
   - Disconnect the phone, restart the PC, and reconnect.

---

## 2. Managing Smart Switch PC Backup Storage Location

By default, Smart Switch saves backups to the user's primary OS drive:
```
C:\Users\<YourUsername>\Documents\Samsung\SmartSwitch\backup\
```

### Changing Backup Drive in Smart Switch GUI:
1. Open Smart Switch on PC.
2. Click **More** (three dots top right) -> **Preferences**.
3. Under the **Backup folder** tab, click **Change**.
4. Browse to your secondary high-capacity drive (e.g., `D:\PhoneBackups\SmartSwitch` or an external SSD).
5. Click **OK**.

### Relocating via NTFS Directory Junction (Symlink):
If the GUI setting fails or you want an immutable redirect from `C:` to `D:`:
```powershell
# Open PowerShell as Administrator:
# 1. Move existing backup directory if present:
Move-Item "$env:USERPROFILE\Documents\Samsung\SmartSwitch\backup" "D:\SamsungSmartSwitchBackup"

# 2. Create an NTFS directory junction pointing C: to D:
New-Item -ItemType Junction -Path "$env:USERPROFILE\Documents\Samsung\SmartSwitch\backup" -Target "D:\SamsungSmartSwitchBackup"
```

---

## 3. Optimizing Windows MTP Transfer Performance & Stability

Android MTP (Media Transfer Protocol) runs as an abstracted virtual file system over USB rather than raw block storage. This can cause Windows Explorer to hang when copying thousands of small files.

### 3.1 Prevent USB Sleep & Power Throttling
1. Press `Win + R` -> type `devmgmt.msc` -> Enter.
2. Expand **Universal Serial Bus controllers**.
3. Right-click each **USB Root Hub (USB 3.0)** -> **Properties** -> **Power Management** tab.
4. **Uncheck** *"Allow the computer to turn off this device to save power"*.
5. Click **OK**.

### 3.2 Keep Phone Awake During Transfer
On your Samsung Galaxy phone:
1. Go to `Settings -> About phone -> Software information` -> Tap **Build number** 7 times to enable Developer options.
2. Go to `Settings -> Developer options` -> Toggle **Stay awake** to **ON** (Screen will never sleep while charging).
3. This prevents Android from putting internal storage I/O subsystems into low-power sleep mode during multi-gigabyte transfers.

### 3.3 The Batch Transfer Protocol
When copying folders from `Internal storage` via Windows File Explorer:
- **DO NOT** select all folders and drag them all at once.
- Transfer in discrete batches:
  1. Batch 1: `DCIM\` (Large photos and videos)
  2. Batch 2: `Download\` and `Documents\`
  3. Batch 3: `Recordings\` and `Music\`
  4. Batch 4: `Android\media\com.whatsapp\` (WhatsApp local backup)

---

## 4. Automated Backup Storage Verification (PowerShell)

Use this lightweight PowerShell script on your Windows PC to verify the total size, file count, and folder structure of your raw backup and Smart Switch backup:

```powershell
# Save as: Verify-BackupParity.ps1
param (
    [string]$RawBackupPath = "$env:USERPROFILE\OneDrive\Desktop\Phone_Full_Raw_Backup_2026",
    [string]$SmartSwitchPath = "$env:USERPROFILE\Documents\Samsung\SmartSwitch\backup"
)

Write-Host "===========================================================" -ForegroundColor Cyan
Write-Host "🔍 ANDROID BACKUP INTEGRITY & PARITY VERIFICATION" -ForegroundColor Cyan
Write-Host "===========================================================" -ForegroundColor Cyan

# 1. Audit Raw Backup Folder
if (Test-Path $RawBackupPath) {
    $rawFiles = Get-ChildItem -Path $RawBackupPath -Recurse -File -ErrorAction SilentlyContinue
    $rawSizeGB = [math]::Round(($rawFiles | Measure-Object -Property Length -Sum).Sum / 1GB, 2)
    Write-Host "`n✅ Raw Storage Mirror Found: $RawBackupPath" -ForegroundColor Green
    Write-Host "   - Total Files: $($rawFiles.Count)" -ForegroundColor White
    Write-Host "   - Total Size:  $rawSizeGB GB" -ForegroundColor White
} else {
    Write-Host "`n⚠️ Raw Storage Mirror Not Found at: $RawBackupPath" -ForegroundColor Yellow
}

# 2. Audit Smart Switch Backup Folder
if (Test-Path $SmartSwitchPath) {
    $ssFiles = Get-ChildItem -Path $SmartSwitchPath -Recurse -File -ErrorAction SilentlyContinue
    $ssSizeGB = [math]::Round(($ssFiles | Measure-Object -Property Length -Sum).Sum / 1GB, 2)
    Write-Host "`n✅ Smart Switch Backup Found: $SmartSwitchPath" -ForegroundColor Green
    Write-Host "   - Total Files: $($ssFiles.Count)" -ForegroundColor White
    Write-Host "   - Total Size:  $ssSizeGB GB" -ForegroundColor White
} else {
    Write-Host "`n⚠️ Smart Switch Backup Not Found at: $SmartSwitchPath" -ForegroundColor Yellow
}

Write-Host "`n===========================================================" -ForegroundColor Cyan
Write-Host "Audit Complete. Compare sizes against Phone Settings -> Storage." -ForegroundColor Cyan
Write-Host "===========================================================" -ForegroundColor Cyan
```

---

## 5. Smart Switch Encryption Considerations

In Smart Switch preferences, you can optionally encrypt your PC backup with a password:

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Encryption Mode | Pros | Cons | Recommendation |
| :--- | :--- | :--- | :--- |
| **No Password (Default)** | Instant restore, zero risk of permanent password lockout. | Backup files on PC are readable if the PC is unencrypted. | **Recommended for personal, password-protected Windows PCs.** |
| **Password Protected** | Military-grade AES-256 encryption on PC storage. | **If you forget the password, the entire backup is permanently lost.** Samsung cannot reset it. | Use only if you store the exact password in a secure password manager. |

</div>
