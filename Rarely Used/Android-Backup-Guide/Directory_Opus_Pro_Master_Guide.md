# 🗂️ Directory Opus 13 Pro: Complete Switcher & Master Reference Guide

> **Target Audience**: Windows users switching from standard Windows File Explorer to **Directory Opus 13 Pro** (currently installed at `C:\Program Files\GPSoftware\Directory Opus\dopus.exe`).  
> **Purpose**: A permanent, offline, beginner-to-power-user operational manual covering the Pro paid feature set, core interface concepts, step-by-step practical workflows, and Explorer replacement configuration.

---

## 📑 Master Table of Contents
1. [The Mindset Shift: Explorer vs. Directory Opus Pro](#1-the-mindset-shift-explorer-vs-directory-opus-pro)
2. [What the Paid Version Provides (Pro vs. Light vs. Windows Explorer)](#2-what-the-paid-version-provides-pro-vs-light-vs-windows-explorer)
3. [The 12 Killer Features of Directory Opus Pro](#3-the-12-killer-features-of-directory-opus-pro)
4. [Day 1 Setup: Configuring a Clean, Powerful Workspace](#4-day-1-setup-configuring-a-clean-powerful-workspace)
5. [Step-by-Step Practical Guides for Daily Workflows](#5-step-by-step-practical-guides-for-daily-workflows)
   - [5.1 Dual-Pane File Management (Zero Drag-and-Drop Errors)](#51-dual-pane-file-management-zero-drag-and-drop-errors)
   - [5.2 Live Quick Filtering (The Asterisk Key Trick)](#52-live-quick-filtering-the-asterisk-key-trick)
   - [5.3 Advanced Multi-File Batch Renamer](#53-advanced-multi-file-batch-renamer)
   - [5.4 Flat View (Flattening 50 Subfolders into One Screen)](#54-flat-view-flattening-50-subfolders-into-one-screen)
   - [5.5 Instant Search via Voidtools Everything Integration](#55-instant-search-via-voidtools-everything-integration)
   - [5.6 Byte-Accurate Duplicate File Finder](#56-byte-accurate-duplicate-file-finder)
   - [5.7 Folder Synchronization & Mirroring](#57-folder-synchronization--mirroring)
6. [Resilient Copy Engine (Queueing, Pausing & Collision Handling)](#6-resilient-copy-engine-queueing-pausing--collision-handling)
7. [Essential Keyboard Shortcuts Cheat Sheet](#7-essential-keyboard-shortcuts-cheat-sheet)
8. [Windows Explorer Replacement & Reversion Guide](#8-windows-explorer-replacement--reversion-guide)

---

## 1. The Mindset Shift: Explorer vs. Directory Opus Pro

Standard Windows File Explorer is a **passive viewer** designed for casual users:
- Transferring files between folders requires manually opening two windows, snapping them side-by-side, and dragging files across.
- Copying a large 50 GB transfer halts or crashes completely if a single file is in use or corrupted.
- Renaming multiple files requires slow one-by-one clicking or installing third-party utilities.
- Searching for files relies on the slow Windows Search Indexer.

Directory Opus Pro is an **active power workbench**:
- **Single Window, Dual Pane**: Source (left) and Destination (right) live in one unified window.
- **Resilient File Engine**: Pausable, resumable, queued file operations with non-destructive error handling.
- **Built-in Power Suite**: Replaces standalone batch renamers, duplicate finders, FTP clients, archive utilities, and sync tools.

```
+-----------------------------------------------------------------------------------+
|  DIRECTORY OPUS 13 PRO WORKBENCH                                            [_][X]|
+-----------------------------------------------------------------------------------+
|  [Menu Bar] File  Edit  View  Tools  Settings  Help                               |
|  [Toolbar]  Back  Forward  Up  Refresh  |  Copy  Move  Delete  Rename  Dual  View |
+------------------------------------+----------------------------------------------+
|  LEFT LISTER (Source)              |  RIGHT LISTER (Destination)                  |
|  Path: C:\Users\Shop PC 2\Downloads|  Path: D:\Backups\Archive                    |
<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

|  [Tab 1: Downloads] [Tab 2: Docs]  |  [Tab 1: Archive]                            |
|  --------------------------------  |  ------------------------------------------  |
|  📄 Invoice_2026.pdf               |  📁 2025_Old_Files                           |
|  🖼️ Photo_001.jpg                  |  📁 Work_Reports                             |
|  📦 Setup_Bundle.zip               |  📄 README.txt                               |
|                                    |                                              |

</div>
+------------------------------------+----------------------------------------------+
|  STATUS: 3 files selected (42.5 MB) | Free Space: D:\ 480 GB (NTFS)               |
+-----------------------------------------------------------------------------------+
```

---

## 2. What the Paid Version Provides (Pro vs. Light vs. Windows Explorer)

Directory Opus is distributed in two editions: **Light** and **Pro**. The Pro version unlocks the complete power user architecture:

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Feature / Tool | Windows File Explorer | Directory Opus Light | Directory Opus 13 Pro (Installed) |
| :--- | :---: | :---: | :---: |
| **Dual-Display (Side-by-Side Panes)** | ❌ (1 window per folder) | ❌ (Single pane only) | ✅ **Full Vertical or Horizontal Dual Panes** |
| **Dual Folder Trees** | ❌ | ❌ | ✅ **Independent folder trees per pane** |
| **Flat View (Flatten subfolders)** | ❌ | ❌ | ✅ **View all nested files in one flat list** |
| **Everything Search Integration** | ❌ (Slow Windows Search) | ⚠️ Basic | ✅ **Native 0.001s instant index search** |
| **Advanced Batch Renamer** | ❌ (Primitive) | ⚠️ Simple text replace | ✅ **RegEx, EXIF camera tags, ID3 audio, presets** |
| **Folder Synchronize Tool** | ❌ | ❌ | ✅ **1-Click folder compare and 2-way sync** |
| **Duplicate File Finder** | ❌ | ❌ | ✅ **MD5 / SHA-256 byte-accurate duplicate scanner** |
| **Integrated FTP / SFTP / SSH** | ❌ | ❌ | ✅ **Browse remote servers like local drives** |
| **Full Archive Virtual Folders** | ⚠️ (Basic Zip only) | ⚠️ Basic Zip | ✅ **7z, RAR, ISO, TAR, GZ treated as live folders**|
| **Integrated Fast Viewer Pane** | ⚠️ (Slow, limited preview) | ✅ Basic images/text | ✅ **Instant preview for images, PDFs, code, hex** |
| **Smart Copy Queue & Pause/Resume**| ❌ (Aborts on error) | ⚠️ Standard copy | ✅ **Pausable, queued, collision-safe transfers** |
| **Scripting & Plugin Architecture** | ❌ | ❌ | ✅ **Full VBScript, JScript, and Python engine** |
| **Total Windows Explorer Takeover** | Default | ✅ Basic | ✅ **Complete shell replacement (`Win+E`, desktop)**|

</div>

---

## 3. The 12 Killer Features of Directory Opus Pro

### 1. Dual-Display Architecture (Source $\rightarrow$ Destination)
Work with two directories simultaneously in one window. The active pane is the **Source**; the passive pane is the **Destination**. Clicking "Copy" immediately transfers selected items across without opening a second window.

### 2. Flat View
Flattens deeply nested folder hierarchies. Instead of navigating through 50 subfolders to find files, Flat View surfaces every single file from all subfolders into one master list where you can filter, sort by size, or delete duplicates.

### 3. Native Voidtools Everything Integration (DOpus 13)
Integrates directly with the Voidtools Everything search engine. File filtering and global disk queries return results across millions of files in less than 50 milliseconds.

### 4. Advanced Batch Renaming Engine
Includes a built-in macro and Regular Expression (RegEx) engine:
- Insert sequential numbers with custom zero-padding (`001`, `002`).
- Extract photo capture dates from camera EXIF data (`2026-10-05_Vacation.jpg`).
- Extract music metadata from ID3 tags (`{artist} - {title}.mp3`).
- Save complex renaming patterns as reusable presets.

### 5. Smart Copy Queue & Error Recovery
- **Drive-Aware Queueing**: Transfers targeting the same physical hard drive are automatically queued sequentially to eliminate mechanical head thrashing.
- **Non-Destructive Error Handling**: If a file is locked or in use, DOpus prompts you to *Skip*, *Retry*, or *Rename* without terminating the rest of the queue.
- **Pausable Operations**: Large multi-gigabyte transfers can be paused and resumed at will.

### 6. Integrated High-Speed Viewer Pane (`F7`)
Previews files directly inside the Lister window without launching external applications:
- **Images**: High-speed rendering with lossless rotation and zoom.
- **Documents**: Scroll through multi-page PDFs and Office documents.
- **Code & Text**: Syntax-highlighted code with line numbers.
- **Binary**: Built-in raw Hexadecimal inspection.

### 7. Instant Filter Bar (`*` Key)
Tapping `*` in any folder opens a real-time filter bar. Typing a keyword or extension hides all non-matching files instantly. Pressing `Esc` immediately restores the full folder view.

### 8. Directory Synchronization Tool (`Tools -> Synchronize`)
Compares two folders (or an entire backup drive against internal storage), calculates differences by file size or timestamp, and mirrors or syncs changes in one click.

### 9. True Duplicate File Finder (`Tools -> Find Duplicate Files`)
Identifies duplicate files using name, size, or cryptographic MD5/SHA checksums, with automated selection rules (e.g., *"Select all duplicates in Folder B, keep originals in Folder A"*).

### 10. Automatic Folder Formats
DOpus detects folder content types and dynamically adjusts its view:
- `Downloads` opens in **Details View** sorted by Date Modified (newest first).
- `Pictures` opens in **Large Thumbnails View** with photo dimension columns.
- `Music` opens with **Artist, Album, and Bitrate** columns.

### 11. Archive Files as Virtual Folders
ZIP, 7z, RAR, TAR, GZ, and ISO files function as native folders. You can enter them, preview files inside them, and copy files out without extracting the entire archive first.

### 12. Full Interface & Toolbars Customization
Every toolbar, button, menu item, and context menu can be edited. Users can attach custom PowerShell scripts, system commands, or batch scripts to custom toolbar buttons.

---

## 4. Day 1 Setup: Configuring a Clean, Powerful Workspace

When first launching Directory Opus 13, the interface displays numerous toolbars. Follow these steps for an optimal initial setup:

```mermaid
flowchart TD
    A["Launch Directory Opus 13"] --> B["Enable Dual Display (F2 or Dual button)"]
    B --> C["Open Viewer Pane (F7 or Viewer Pane button)"]
    C --> D["Set Dark / Light Theme in Preferences"]
    D --> E["Enable Everything Search Integration"]
    E --> F["Save as Default Lister Layout"]
```

### Step 1: Launch the Program
- Run: `C:\Program Files\GPSoftware\Directory Opus\dopus.exe` (or press `Win + S` and search for **Directory Opus**).

### Step 2: Enable Dual-Pane Mode
- Click the **Dual Display** button on the top toolbar (or press `F2`).
- The window splits into two independent panes (Left = Source, Right = Destination).

### Step 3: Turn on the Viewer Pane
- Press **`F7`** (or click the **Viewer Pane** icon on the top toolbar).
- A preview panel opens on the right side. Clicking any image, text file, or PDF displays an instant preview. Press `F7` again to toggle it off when not needed.

### Step 4: Configure Theme and Font Scaling
- Navigate to: `Settings -> Preferences -> Display -> Colors and Fonts`.
- Under theme settings, set DOpus to follow your Windows Dark/Light mode preferences.

### Step 5: Save as Default Lister Layout
- Once your panes and views are configured to your liking, go to:
  `Settings -> Set As Default Lister`.
- DOpus will now open with this exact layout every time.

---

## 5. Step-by-Step Practical Guides for Daily Workflows

### 5.1 Dual-Pane File Management (Zero Drag-and-Drop Errors)
1. In the **Left Pane**, browse to your source folder (e.g., `Downloads`).
2. In the **Right Pane**, browse to your target folder (e.g., `D:\MyBackup`).
3. Select the desired files in the Left Pane (`Ctrl + Click` or `Ctrl + A`).
4. Click the **Copy Files** button on the top toolbar (or press `Ctrl + 1`).
5. Files copy directly into the Right Pane without accidental drops into wrong folders.

---

### 5.2 Live Quick Filtering (The Asterisk Key Trick)
1. Open any directory with hundreds of files.
2. Press the **`*`** (asterisk) key on your keyboard.
3. The Filter bar pops up at the bottom of the pane.
4. Type `.pdf` or a specific file name. Non-matching files are hidden in real time.
5. Press **`Esc`** to clear the filter and restore all files.

---

### 5.3 Advanced Multi-File Batch Renamer
1. Select the files you want to rename.
2. Click the **Rename** button on the toolbar (or press `F2`).
3. The Advanced Rename dialog displays a real-time "Old Name" vs. "New Name" preview:
   - **Sequential Numbering**: Set Mode to *Standard*, enter base name `Document_`, and add `[#]` for numbers (`Document_01`, `Document_02`).
   - **Date Prefixing**: Click the macro dropdown and select `{date}` to prefix current or file dates.
   - **Find and Replace**: Switch mode to *Find and Replace* to substitute words or eliminate spaces.
4. Verify the preview on the right side.
5. Click **OK**.

---

### 5.4 Flat View (Flattening 50 Subfolders into One Screen)
1. Open a directory containing multiple levels of subfolders.
2. Click the **Flat View** button on the toolbar (or select `View -> Flat View -> Mixed (No Folders)`).
3. The folder hierarchy dissolves: every file buried across all subfolders is displayed in one single list.
4. Sort by the **Size** column to immediately identify large files taking up disk space.
5. When finished, select `View -> Flat View -> Off` to return to standard folder browsing.

---

### 5.5 Instant Search via Voidtools Everything Integration
1. In Directory Opus 13, press **`Ctrl + F`** or click into the search field.
2. Select the search mode as **Everything**.
3. Type your query (e.g., `*.docx invoice`).
4. Results appear in under 50 milliseconds across your entire storage array.

---

### 5.6 Byte-Accurate Duplicate File Finder
1. Navigate to: `Tools -> Find Duplicate Files`.
2. In the configuration panel:
   - Specify the folders to search.
   - Choose comparison mode: **Filename & Size** (fast) or **MD5 / SHA Checksum** (100% byte-accurate).
3. Click **Find**.
4. Duplicate groups are displayed with alternating background colors.
5. Use the selection helpers to keep the oldest file in each group and delete duplicate copies.

---

### 5.7 Folder Synchronization & Mirroring
1. Navigate to: `Tools -> Synchronize`.
2. Set the **Source** folder (e.g., local work folder) and **Destination** folder (e.g., external backup drive).
3. Select the comparison method (Size and Date, or Content Comparison).
4. Select the sync mode: **One-Way Mirror** (updates destination to match source) or **Two-Way Sync**.
5. Click **Compare** to preview all differences.
6. Click **Synchronize** to execute the transfer.

---

## 6. Resilient Copy Engine (Queueing, Pausing & Collision Handling)

Unlike Windows Explorer, file transfers in Directory Opus Pro do not fail silently:

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Scenario | Windows Explorer Behavior | Directory Opus Pro Behavior |
| :--- | :--- | :--- |
| **File in Use / Locked** | Halts entire 50 GB transfer with an error dialog. | Prompts with *Skip*, *Retry*, *Skip All*, or *Queue for Later*; remainder continues uninterrupted. |
| **Filename Conflict** | Generic "Replace or Skip" prompt. | Side-by-side thumbnail comparison with date/size info, auto-rename (`File (2).ext`), or replace older only. |
| **Multiple Simultaneous Copies** | Runs all transfers at once, thrashing the drive head and slowing speeds. | Automatically queues jobs targeting the same physical disk, maintaining maximum sequential transfer speed. |
| **Need to Pause** | Pause button often freezes or fails to resume properly. | Robust Pause and Resume support that retains queue position across sleep/wake states. |

</div>

---

## 7. Essential Keyboard Shortcuts Cheat Sheet

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Shortcut | Action | What It Does |
| :--- | :---: | :--- |
| **`F7`** | Toggle Viewer Pane | Opens or closes the built-in instant file preview panel. |
| **`F2`** | Dual Display / Rename | Toggles dual-pane view (or opens Rename dialog when files are selected). |
| **`*` (Asterisk)** | Quick Filter | Opens the live instant filter bar at the bottom of the active pane. |
| **`Ctrl + Q`** | FTP Quick Connect | Opens the FTP Quick Connect connection box. |
| **`Tab`** | Switch Active Pane | Toggles focus between the Left and Right panes. |
| **`Ctrl + T`** | New Folder Tab | Opens a new tab within the current pane. |
| **`Ctrl + W`** | Close Folder Tab | Closes the active tab. |
| **`Ctrl + 1`** | Copy to Other Pane | Copies selected files directly to the opposite pane. |
| **`Ctrl + 2`** | Move to Other Pane | Moves selected files directly to the opposite pane. |
| **`Ctrl + F`** | Find / Search | Activates the search bar (with Everything search support). |
| **`+` (Plus Key)** | Select by Pattern | Selects all files matching a wildcard pattern (e.g., `*.png`). |
| **`-` (Minus Key)**| Deselect by Pattern | Deselects all files matching a wildcard pattern. |
| **`Esc`** | Clear / Cancel | Clears active filter, deselects search results, or closes dialogs. |

</div>

---

## 8. Windows Explorer Replacement & Reversion Guide

Directory Opus Pro can cleanly take over as your default file manager for all folder interactions throughout Windows.

### Enabling Explorer Replacement:
1. Open Directory Opus -> Go to: `Settings -> Preferences`.
2. In the top-left search box, type: `Explorer Replacement`.
3. Select **Launching Opus -> Explorer Replacement**.
4. Choose **Replace Explorer for all folder opening**:
   - Any folder opened from the desktop, shortcuts, or other software will open in Directory Opus.
   - Pressing **`Win + E`** will launch Directory Opus instead of Windows Explorer.
5. *(Recommended)* Check **Open external folders in a new tab** to keep everything organized in a single window.
6. Click **Apply** and **OK**.

### Safe Reversion (If Ever Needed):
If you ever need Windows Explorer back as the default handler:
1. Return to: `Settings -> Preferences -> Launching Opus -> Explorer Replacement`.
2. Select **Don't replace Explorer**.
3. Click **Apply** and **OK**.
4. System folder associations immediately revert back to default Windows Explorer without registry tampering.

---

## 9. The 3-Tier Mastery Playbook (Beginner $\rightarrow$ Intermediate $\rightarrow$ Advanced)

---

### 🟢 Level 1: Beginner (Foundations, Usability & Muscle Memory)

*Goal: Overcoming interface overwhelm, establishing effortless navigation habits, and eliminating friction in everyday file tasks.*

#### 1. The Dual-Pane Rule of Law
- **Source vs. Destination**: The highlighted pane with the colored title bar is the **Source** (where you select files). The other pane is the **Destination** (where files go).
- **The Tab Key**: Press **`Tab`** to instantly flip focus between the Left and Right panes without moving your mouse.
- **Copy Without Dragging**: Select files in the Source pane $\rightarrow$ Click **Copy Files** (or press `Ctrl + 1`) $\rightarrow$ They immediately transfer to the exact folder open in the Destination pane.

#### 2. Mastering Folder Tabs (Like Chrome / Firefox)
- **Middle-Click to Open Tab**: Click your mouse wheel on any folder to open it in a new tab in the background.
- **Locking Vital Tabs**: Right-click a tab header (e.g., your `Downloads` or `Projects` tab) $\rightarrow$ Select **Lock Tab** (or **Lock - Allow Nav Changes**). Even if you browse elsewhere, clicking the tab returns you to your home folder, preventing accidental closure.
- **`Ctrl + T` & `Ctrl + W`**: Instantly creates a new tab or closes the active tab.

#### 3. The Live Quick Filter (`*` Key)
- Never scroll looking for a file among 1,000 files.
- Press **`*`** (asterisk) on your keyboard $\rightarrow$ Type the first 2 or 3 letters (e.g., `inv` for invoices) $\rightarrow$ Only matching files remain visible.
- Press **`Esc`** to immediately restore the full view.

#### 4. The Viewer Pane (`F7`) for Instant Reading
- Press **`F7`** to open the side preview pane.
- Arrow up and down through files: photos, PDFs, text, Markdown documents, and videos play or render instantly.
- Press **`Spacebar`** while the viewer is active to scroll through long documents without touching your mouse.

#### 5. Beginner Hidden Gems & Micro-Tips
- **Inline Rename without Double-Click Lag**: In Windows Explorer, clicking a file name to rename it often accidentally opens the file. In DOpus, select the file and press **`F2`** to immediately enter inline rename mode.
- **Checkbox Selection Mode**: If you hate holding `Ctrl` while clicking multiple files, turn on Checkbox mode (`Preferences -> File Displays -> Mouse -> Allow checkbox selection`). Checkboxes appear next to every file.
- **Breadcrumb Path Bar**: Click any sub-segment in the top address bar path to jump directly to parent folders, or click the small arrows to view sibling directories.
- **Backspace Up-Navigation**: Press **`Backspace`** to jump one folder level up.

#### ⌨️ Beginner Keyboard Shortcuts

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Shortcut | Action | Why It Saves Time |
| :--- | :---: | :--- |
| **`Tab`** | Toggle Active Pane | Jumps between left and right lister instantly. |
| **`F7`** | Toggle Viewer Pane | Previews Markdown, PDFs, images, and code in 0s. |
| **`*` (Asterisk)** | Quick Filter | Filters files in real time as you type. |
| **`F2`** | Inline Rename / Batch | Renames file without accidental launch clicks. |
| **`Ctrl + T` / `Ctrl + W`** | New / Close Tab | Keeps multiple working directories in one window. |
| **`Backspace`** | Go Up One Folder | Fastest way to climb directory hierarchies. |
| **`Ctrl + H`** | Toggle Hidden Files | Shows or hides hidden and system files on demand. |

</div>

---

### 🟡 Level 2: Intermediate (Productivity Multipliers & File Power-Tools)

*Goal: Eliminating repetitive tasks, managing complex folder structures, and leveraging automated tools.*

#### 1. Flat View (The Nested Folder Destroyer)
- **The Problem**: A folder has 30 subfolders, each containing 5 images. You want all 150 images in one folder without manually opening 30 folders.
- **The Solution**: Click `View -> Flat View -> Mixed (No Folders)`.
  - All 30 subfolders dissolve.
  - Every file buried inside displays in one continuous flat list.
  - Press `Ctrl + A` $\rightarrow$ Cut $\rightarrow$ Paste into your master folder.
- **Flat View Modes**:
  - *Mixed (No Folders)*: Shows files only, completely ignoring subfolder rows.
  - *Grouped*: Groups files under visual subfolder headers.

#### 2. Advanced Batch Renaming Mastery
Press **`F2`** with multiple files selected to enter the Advanced Rename dialog:
- **Adding Sequential Numbering with Padding**:
  - Old Name: `*`
  - New Name: `Client_Project_[#3]`
  - Result: `Client_Project_001.pdf`, `Client_Project_002.pdf`, etc.
- **Camera EXIF Date Stamping**:
  - Click the **Metadata** icon in the rename dialog $\rightarrow$ Select `Camera Date Taken`.
  - New Name: `{datetaken|D#yyyy-MM-dd}_{name}` $\rightarrow$ Automatically prefixes photos with exact shooting date (`2026-10-05_IMG_1234.jpg`).
- **Regular Expressions (RegEx)**:
  - Toggle the **Regular Expressions** checkbox.
  - Replace spaces with underscores: Find: `\s+` | Replace: `_`
- **Saving Reusable Presets**:
  - Click the **Star / Add to Presets** button at the top of the Rename dialog to save your formula (e.g., "Clean Photo Names", "Invoice Numbering") for 1-click execution in the future.

#### 3. Native "Everything" Search Integration (DOpus 13 Pro)
- Press **`Ctrl + F`** $\rightarrow$ Set Search Mode to **Everything**.
- Queries bypass slow Windows search and return matches across 10 TB of storage in 0.01 seconds.
- **Advanced Syntax Examples**:
  - `ext:pdf dm:today` $\rightarrow$ Finds all PDFs modified today across all drives.
  - `size:>1gb` $\rightarrow$ Instantly finds massive space-hogging files.
  - `*.mp4 pic` $\rightarrow$ Finds MP4 videos containing "pic" in their path or name.

#### 4. Folder Formats (Auto-Switching Display Rules)
Never manually change views from "Thumbnails" to "Details" again:
1. Navigate to `Settings -> Preferences -> Folders -> Folder Formats`.
2. Configure preset rules:
   - **Downloads folder**: Automatically set to *Details View*, sorted by *Date Modified (Descending)*.
   - **Pictures / DCIM**: Automatically set to *Large Thumbnails (256px)* with *Dimensions* and *Date Taken* columns visible.
   - **Code / Repositories**: Automatically set to *Details View* with *File Extension* and *Git Status* columns.
3. Click **Save -> For this folder** (or set it globally by content type).

#### 5. Folder Tab Groups (Instant Workspace Restores)
- If you frequently work with specific pairs of folders (e.g., Left = `C:\Projects\ClientA`, Right = `D:\Backups\ClientA`):
- Open both folders in your dual panes $\rightarrow$ Go to `Favorites -> Tab Groups -> Save Folder Tabs`.
- Name it **"Client A Workspace"**.
- Now, 1 click on that tab group in your toolbar instantly launches both tabs and splits the panes automatically.

#### 6. Intermediate Hidden Gems & Micro-Tips
- **Wildcard Selection (`+` and `-`)**:
  - Press the **`+`** (plus) key on your numpad $\rightarrow$ Type `*.png` $\rightarrow$ All PNGs in the folder are selected instantly.
  - Press **`-`** (minus) $\rightarrow$ Type `*draft*` $\rightarrow$ Deselects any file containing the word "draft".
- **Real-Time Checksum Verification**:
  - Right-click column headers $\rightarrow$ Add Columns $\rightarrow$ General $\rightarrow$ **MD5 Checksum** or **SHA-256**.
  - DOpus computes hashes on the fly to confirm file downloads haven't been corrupted.
- **Copy Queue Inspection**:
  - When copying large files, open the **Jobs Bar** at the bottom to pause, re-order transfers, or limit transfer speed to leave bandwidth for other apps.

#### ⌨️ Intermediate Keyboard Shortcuts

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Shortcut | Action | Why It Saves Time |
| :--- | :---: | :--- |
| **`Ctrl + Shift + F`** | Advanced Find Files | Opens the deep search panel with filters and Everything mode. |
| **`+` (Plus Key)** | Select by Pattern | Selects all files matching wildcards (`*.docx`, `*2026*`). |
| **`-` (Minus Key)** | Deselect by Pattern | Removes specific patterns from current selection. |
| **`Ctrl + 1`** | Copy to Destination | Copies selected files directly across to the opposite pane. |
| **`Ctrl + 2`** | Move to Destination | Moves selected files directly across to the opposite pane. |
| **`Ctrl + Alt + K`** | Calculate Folder Sizes | Shows byte sizes for all folders in the current view. |
| **`F4`** | Edit Path Bar | Puts cursor directly into the address bar to paste or type a path. |

</div>

---

### 🔴 Level 3: Advanced (Custom Engineering, Scripts & Deep Power Hacks)

*Goal: Turning Directory Opus into an automated, programmable file command center using custom buttons, scripts, and shell integrations.*

#### 1. Creating Custom Toolbar Buttons (The Internal Command Engine)
Directory Opus contains a native internal command language (`Copy`, `Delete`, `Select`, `Go`, `Set`, `Clipboard`). You can create custom buttons for tasks that usually require scripts.

**How to create any custom button:**
1. Right-click any empty space on a toolbar $\rightarrow$ Select **Customize**.
2. Right-click where you want the button $\rightarrow$ Click **New -> New Button**.
3. Right-click the new button $\rightarrow$ Click **Edit**.
4. Paste any of the killer command formulas below $\rightarrow$ Click **OK** $\rightarrow$ Click **OK** to close Customize mode.

---

#### 🌟 4 Ready-to-Use Killer Custom Buttons

##### Button A: "Bundle Selected Files into a New Folder"
Select 10 loose files $\rightarrow$ Click this button $\rightarrow$ A dialog asks for a folder name $\rightarrow$ Creates the folder and automatically moves the selected files inside:
```
Copy MOVE HERE CREATEFOLDER="{dlgstring|Enter New Folder Name:}"
```

##### Button B: "Copy Clean Full Path to Clipboard"
Copies the bit-accurate path of selected files (e.g., `C:\Documents\Report.pdf`) with zero quotation mark hassle:
```
Clipboard COPYNAMES=single
```
*(To copy as forward-slash web/Unix URLs, use: `Clipboard COPYNAMES=url`)*.

##### Button C: "Flatten & Move All to Current Directory"
Select a folder containing nested subfolders $\rightarrow$ Click this button $\rightarrow$ Moves all files out of every subfolder into the root, and deletes the empty subfolders:
```
@nodeselect
Copy FILE="*.*" FROM="{filepath$}\*" TO="{filepath$}" MOVE
Delete FILE="{filepath$}\*" QUIET NORECYCLE
```

##### Button D: "Convert & Resize Images On-the-Fly"
Select any high-resolution photos $\rightarrow$ Click this button $\rightarrow$ Instantly converts them to 1920px JPGs for email/web sharing:
```
Image CONVERT=jpg WIDTH=1920 PRESERVEASPECTRATIO HERE
```

---

#### 2. File Collections (Virtual Filesystem Workspaces)
- **What they are**: Virtual folders that hold references to files stored across 5 different hard drives, network shares, and USBs—**without duplicating or moving the physical files**.
- **How to use**:
  - In the left Folder Tree, expand **File Collections**.
  - Right-click $\rightarrow$ **New Collection** $\rightarrow$ Name it `"Tax Audit 2026"`.
  - Drag PDFs from your `C:` drive, scans from your `D:` drive, and receipts from your `E:` drive into this collection.
  - You can now view, rename, and process them all in one unified place without breaking their original disk paths.

#### 3. Floating Desktop AppBars (Docked Quick Launchers)
- You can turn any DOpus toolbar into an independent, auto-hiding Windows desktop dock.
- Right-click a toolbar $\rightarrow$ **Toolbars** $\rightarrow$ Select the toolbar $\rightarrow$ Drag it to the very edge of your Windows desktop screen (top, bottom, left, or right).
- It snaps to the screen edge like a macOS dock or Windows taskbar.
- Right-click the docked bar $\rightarrow$ Turn on **Auto-Hide**. Move your mouse to the screen edge, and your file shortcuts smoothly slide out!

#### 4. NTFS Color Labels & Persistent Metadata
- DOpus can color-code your files and folders natively using Windows NTFS Alternate Data Streams (ADS):
- Right-click any file $\rightarrow$ **Set Label** $\rightarrow$ Choose **Red (Urgent)**, **Green (Completed)**, or **Orange (Review)**.
- The entire file row tints with that color, making critical documents pop visually in large folders.
- Labels persist across reboots and remain attached to the files even if you move them between NTFS drives.

#### 5. Advanced Scripting (JScript / VBScript / Python)
For enterprise-grade automation, DOpus buttons can execute native scripting engines:
- Script dialogs with custom GUI dropdowns and checkboxes.
- Automated file sorting based on regex file content or SHA hashes.
- Automated API pings or webhooks upon folder changes.

#### ⌨️ Advanced Keyboard Shortcuts & Power Modifiers

<div class="table-responsive" style="overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch;">

| Shortcut | Action | Why It Saves Time |
| :--- | :---: | :--- |
| **`Ctrl + B`** | Select Sibling Folder | Jumps to adjacent sibling directory in folder tree. |
| **`Ctrl + J`** | Jump to Path / Favorite | Opens rapid-jump path finder with autocomplete. |
| **`Ctrl + Shift + N`** | New Folder with Name | Creates a folder and immediately prompts for its name. |
| **`Alt + Double-Click`** | File Properties | Instant access to detailed file metadata and security tabs. |
| **`Ctrl + Drag`** | Force Copy | Guarantees copy instead of move when dragging between panes. |
| **`Shift + Drag`** | Force Move | Guarantees move instead of copy across different drives. |
| **`Alt + Drag`** | Create Shortcut | Instantly creates a Windows shortcut `.lnk` in destination. |

</div>

---

## 10. Essential Software Settings & Preference Tweaks (Must-Configure)

> To access settings in Directory Opus: Go to the top menu bar $\rightarrow$ **Settings** $\rightarrow$ **Preferences** (or press **`Ctrl + Shift + P`**).  
> In the top-left search box of the Preferences window, you can type any setting keyword to jump directly to it!

Here are the top 10 high-impact software settings every Directory Opus user should configure:

---

### 1. Double-Click Empty Space to Go Up a Folder
* **Why it matters**: In Windows Explorer, you constantly have to move your mouse up to the tiny "Up" arrow or breadcrumb bar. With this setting, you simply double-click any empty blank space in the file window, and DOpus immediately jumps up one folder level!
* **Where to set**:
  - `Preferences -> File Displays -> Mouse`
  - Under **Double-click on file display background**:
  - Choose: **Go to parent folder** (Command: `Go UP`).

---

### 2. Tab Reuse (Never Open 20 Windows Again)
* **Why it matters**: When you open folders from Desktop shortcuts or external programs, Explorer opens a new window every time, cluttering your taskbar. This setting forces all external folders to open as a **new tab** inside your existing Directory Opus window.
* **Where to set**:
  - `Preferences -> Launching Opus -> Explorer Replacement`
  - Check: **Open external folders in a new tab**.

---

### 3. Session Restore (Remember Open Tabs on Restart)
* **Why it matters**: If you close DOpus or reboot Windows, you shouldn't have to navigate back to your 5 working project folders manually.
* **Where to set**:
  - `Preferences -> Launching Opus -> Startup`
  - Under **When Opus starts, open**:
  - Select: **Re-open tabs that were open when Opus was last closed** (or **Open the Default Lister**).

---

### 4. Smart Copy Queueing (Eliminate Disk Stutter)
* **Why it matters**: Copying two large files to the same physical hard drive simultaneously causes mechanical disk thrashing and slows down write speeds by 70%. DOpus can automatically queue operations so they run one after the other at maximum sequential speed.
* **Where to set**:
  - `Preferences -> File Operations -> Copying Files`
  - Check: **Automatically manage copy queues**.
  - Check: **Queue copies to the same physical drive**.

---

### 5. Auto-Size Columns (No More Cut-Off Filenames)
* **Why it matters**: Fixes annoying truncated names like `Very_Long_Document_Nam...pdf`. DOpus dynamically adjusts column widths to fit the exact length of your files.
* **Where to set**:
  - `Preferences -> File Displays -> Options`
  - Check: **Automatically size columns to fit contents**.

---

### 6. Alternating Row Colors (Zebra Striping for Visual Comfort)
* **Why it matters**: When looking at a folder with 500 files and 8 columns (Date, Size, Type, Dimensions), it's easy for your eyes to lose track of which row a column belongs to. Alternating subtle colored stripes makes reading long lists effortless.
* **Where to set**:
  - `Preferences -> Display -> Colors and Fonts`
  - Click: **File display background (alternating rows)**.
  - Choose a slightly lighter or darker tint (e.g., subtle dark charcoal in Dark Mode).

---

### 7. Instant Filter Bar: "Filter as You Type"
* **Why it matters**: Makes the `*` filter bar supercharged. As you type each letter, files filter out instantaneously in real time.
* **Where to set**:
  - `Preferences -> File Display Modes -> Filter Bar`
  - Check: **Filter as you type**.
  - Check: **Use partial matching** (e.g., typing `doc` will match `my_document.pdf`).

---

### 8. Calculate Folder Sizes "On Demand" (Save Disk Power)
* **Why it matters**: Having DOpus constantly read thousands of subfolders on huge external or network drives in the background spins up disks and slows down browsing. Setting this to "On Demand" keeps browsing lightning fast, while letting you calculate folder size only when you press `Ctrl + Alt + K` or hover.
* **Where to set**:
  - `Preferences -> File Displays -> Options`
  - Under **Calculate folder sizes**:
  - Select: **Never** (or **Only when requested**).

---

### 9. Delete Confirmation & Recycle Bin Safety
* **Why it matters**: Protects you from accidental data loss. Ensures regular deletes always route safely to the Windows Recycle Bin, while warning you before permanent Shift-Deletes.
* **Where to set**:
  - `Preferences -> File Operations -> Deleting Files`
  - Ensure checked: **Delete to Recycle Bin where possible**.
  - Ensure checked: **Ask for confirmation before deleting permanently**.

---

### 10. Enable Voidtools Everything Search Integration
* **Why it matters**: Connects DOpus 13 directly to the Voidtools Everything NTFS index, giving you sub-second searches across millions of files.
* **Where to set**:
  - `Preferences -> File Operations -> Everything Search` (or type `Everything` in the Preferences search box).
  - Check: **Enable Everything search support**.

---

## 🏁 Summary: The Progression Path

```
+-----------------------------------------------------------------------------------+
|  LEVEL 1 (Week 1-2): Dual-Pane + Viewer (F7) + Filter (*) + Tab Switch            |
|  LEVEL 2 (Month 1):  Flat View + Batch Rename (F2) + Everything Search + Sync     |
|  LEVEL 3 (Pro):      Custom Buttons + Virtual Collections + Docked AppBars + RegEx|
+-----------------------------------------------------------------------------------+
```

Master these three tiers and configure the 10 core settings above to turn Directory Opus into the fastest, most capable file management environment available on Windows.
