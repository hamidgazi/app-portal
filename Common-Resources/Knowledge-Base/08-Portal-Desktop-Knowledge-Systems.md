# 🏛️ Domain 8: Architecture Governance, Workspace Portals & Knowledge Distillation

> **Part of the [Master Engineering Knowledge Base Index](../LESSONS_AND_LEARNINGS.md)** · *Immutable release architecture, Master App Portal v2.5 systems, offline diagramming, mobile Markwon rendering constraints, and non-fiction book distillation.*

---

## 📑 Module Contents

- **[1. Core Architectural Philosophy, Immutability & Living Client Governance](#1-core-architectural-philosophy-immutability--living-client-governance)**
  - [1.1 The "Zero-Dependency First" Principle](#11-the-zero-dependency-first-principle)
  - [1.2 The "Local-First & 100% Offline" Rule](#12-the-local-first--100-offline-rule)
  - [1.3 The "Reversibility as a First-Class Feature" Law](#13-the-reversibility-as-a-first-class-feature-law)
  - [1.4 Byte-for-Byte Immutability Guard for Frozen Releases](#14-byte-for-byte-immutability-guard-for-frozen-releases)
  - [1.5 Single-File Standalone Static Deployments (`v2.html`)](#15-single-file-standalone-static-deployments-v2html)
  - [1.6 Ambient Particle Acceleration & Touch Transparency](#16-ambient-particle-acceleration--touch-transparency)
  - [1.7 Headless Selenium Resource Management in Long Test Suites](#17-headless-selenium-resource-management-in-long-test-suites)
  - [1.8 Post-Celebration Public Wrap-Up & Offline Living Archive Demarcation Pattern](#18-post-celebration-public-wrap-up--offline-living-archive-demarcation-pattern)
  - [1.9 High-Frequency Ticker Accessibility & Vestibular Reduced-Motion Resilience in Static Celebrations](#19-high-frequency-ticker-accessibility--vestibular-reduced-motion-resilience-in-static-celebrations)
- **[2. Workspace Portals, Offline Diagramming, Mobile Markdown & Book Distillation](#2-workspace-portals-offline-diagramming-mobile-markdown--book-distillation)**
  - [2.1 The Mermaid Raw-Code Leak Trap & Zero-Dependency Native CSS Flowchart Architecture in Offline PWAs](#21-the-mermaid-raw-code-leak-trap--zero-dependency-native-css-flowchart-architecture-in-offline-pwas)
  - [2.2 Master App Portal Resilience: Hash Routing, Notch Defenses & Token Sanitization](#22-master-app-portal-resilience-hash-routing-notch-defenses--token-sanitization)
  - [2.3 Mobile-First Markdown Architecture: Native Markwon Rendering Constraints, Math Hygiene & Blockquote Canvas Clipping](#23-mobile-first-markdown-architecture-native-markwon-rendering-constraints-math-hygiene--blockquote-canvas-clipping)
  - [2.4 Universal Non-Fiction Book Distillation Algorithm & Word TOC Inline-Formatting Integrity](#24-universal-non-fiction-book-distillation-algorithm--word-toc-inline-formatting-integrity)
  - [2.5 Master App Portal v2.5 Architecture — ISO QR Encoding, Non-Overlapping Touch Zones, Zero-Jank Scroll & Markdown Link Tokenization](#25-master-app-portal-v25-architecture--iso-qr-encoding-non-overlapping-touch-zones-zero-jank-scroll--markdown-link-tokenization)

---

## 1. Core Architectural Philosophy, Immutability & Living Client Governance

### 1.1 The "Zero-Dependency First" Principle

- **The Problem**: Modern frameworks (Flutter, React Native, Electron) carry immense baggage. A standard Flutter app bundle exceeds 35–80 MB; an Electron app consumes 150+ MB for simple utilities.
- **The Finding**: In our forensic teardown of *Prayer Times 3.8.4* (`PRAYER_TIMES_3_8_4_TEARDOWN.md`), embedding Flutter runtime libraries (`libflutter.so`, `libapp.so`) inside an existing native application solely for secondary screens inflated the base APK to **174.4 MB**, causing high RAM usage and sluggish cold starts.
- **The Solution**: 
  - For Web: Pure single-file vanilla HTML5 + CSS3 + ES6 JavaScript. Zero external CDNs, zero NPM dependencies. Instantaneous parsing and rendering.
  - For Mobile: Native Kotlin / Java 21 `WebView` wrapper with `@JavascriptInterface` bridge. Result: **1.5 MB APK** with 60 FPS performance and 0ms startup time.

### 1.2 The "Local-First & 100% Offline" Rule

- Never depend on network connectivity for core functionality.
- Calculate formulas locally (astronomy, countdowns, deduplication, hash checking) rather than polling remote REST APIs.
- Cache everything required for the application shell using a Service Worker on first load.

### 1.3 The "Reversibility as a First-Class Feature" Law

- Destructive operations (file movements, deletions, bulk reorganizations) must always be reversible.
- Always implement a persistent transaction journal (e.g. `.organizer_history.json`) capturing source, destination, and created directories, accompanied by a 1-tap Undo/Rollback mechanism.

---

### 1.4 Byte-for-Byte Immutability Guard for Frozen Releases

- **The Challenge**: When expanding an application with new datasets (e.g. extending from a 12,980-message release to an 18,589-message Version 2.0), there is high risk of contaminating or regressing the original baseline release that the client or recipient already has.
- **The Pattern**: Treat the initial release (`index.html` / `Project_v1.html`) as an immutable forensic baseline. Pin its exact byte size and cryptographic SHA-256 hash inside automated test gates (`test_v1_immutability.py`).
- **Bitwise Parity Enforcement**:
```python
def test_v1_immutability(self):
    actual_hash = hashlib.sha256(open('index.html', 'rb').read()).hexdigest().upper()
    self.assertEqual(actual_hash, EXPECTED_SHA256)
    self.assertEqual(os.path.getsize('index.html'), EXPECTED_SIZE)
```

### 1.5 Single-File Standalone Static Deployments (`v2.html`)

- On static hostings like GitHub Pages, keep major version iterations completely self-contained (`v2.html`).
- Guarantee 100% byte parity between the canonical source file (`..._v2.html`) and the root deployment alias (`v2.html`).
- Ensure all SVG assets, fallback graphics, and state management controllers are embedded inline, guaranteeing zero broken relative links, 0ms latency, and full offline resilience.

### 1.6 Ambient Particle Acceleration & Touch Transparency

- When adding floating atmospheric elements (rose petals, sparkles, confetti) over an interactive application:
  1. Always set `pointer-events: none;` on the particle canvas/container to prevent blocking clicks, scrolling, or photo interactions.
  2. Implement a dedicated 44x44px floating toggle button with accessible ARIA states (`aria-pressed`, `aria-label`) so users can pause effects on low-power devices.
  3. Use CSS keyframe transforms (`translate3d`, `rotate`, hardware-accelerated composite layers) rather than expensive continuous JS canvas repaints where possible.

### 1.7 Headless Selenium Resource Management in Long Test Suites

- Running 300+ tests including multiple Selenium browser fixtures can cause socket or memory exhaustion if headless Chrome/chromedriver instances are not explicitly terminated in `tearDownClass`.
- Always wrap `driver.quit()` inside a safe `try...finally` block, set explicit script timeouts (`driver.set_script_timeout(10)`), and clean up orphaned background driver processes before executing full test discovery.

### 1.8 Post-Celebration Public Wrap-Up & Offline Living Archive Demarcation Pattern

- **The Privacy Lifecycle Dilemma**: When hosting intimate or relationship-focused web applications (e.g. birthday gifts, couple chat analysis, wedding countdowns) on public static hosting like GitHub Pages, keeping private chat logs, personal photos, and interactive quizzes live indefinitely exposes personal data to public scrapers, search indexing, and unwanted visitors once the celebration event passes.
- **The Architectural Demarcation Strategy**:
  1. *Permanent Offline Preservation*: Before modifying public endpoints, freeze full-featured living editions into dedicated local offline directories (`version_1_offline/`, `version_2_offline/`) on the user's local PC. Ensure all asset dependencies (such as local `images/` folders) are co-located so the archives execute 100% standalone with 0 network calls and 0 missing file errors.
  2. *Cryptographic Baseline Immutability*: Lock down the offline archives using SHA-256 cryptographic hashes and exact byte counts in automated immutability test suites (`test_v1_immutability.py`).
  3. *Public Wrap-Up Deployment*: Replace the live public entry points (`index.html`, `v2.html`) with an elegant, dignified wrap-up page announcing the celebration's conclusion and displaying a live countdown to the next milestone.
  4. *Zero-Knowledge Live Deployment Invariant*: The public wrap-up must be strictly audited to contain zero personal chat messages, zero private photos, zero secret unlock passcodes, zero audio elements, and strict adherence to sacred reverent phrasing (*Allah Ta'ala*).
  5. *Decoupled Particle Loop Control*: For ambient particle animations (e.g. rose petals, snow), decouple one-time canvas initialization and window resize listeners from playback controls. Toggling particle states must invoke dedicated `start()`/`stop()` routines utilizing `cancelAnimationFrame` to eliminate event listener leaks and prevent multi-frame concurrency spikes on rapid user taps.

### 1.9 High-Frequency Ticker Accessibility & Vestibular Reduced-Motion Resilience in Static Celebrations

- **The Screen Reader Audio Flood Trap (`aria-live="polite"` on 1s Countdowns)**:
  - Placing `aria-live="polite"` or `aria-live="assertive"` on real-time countdown digits ticking every second causes assistive screen readers (iOS VoiceOver, Android TalkBack, Windows NVDA) to announce newly updated seconds every 1,000 milliseconds.
  - This completely swamps the speech synthesizer queue, drowning out page navigation and locking users into an endless stream of numbers.
  - *The Architectural Rule*: For high-frequency timers, strictly set `aria-live="off"` or remove `aria-live` entirely from the timer grid. Provide accessible semantic orientation via `role="timer"` and `aria-label="Countdown to [Target]"`, enabling users to inspect the remaining time on-demand without involuntary audio interruptions.
- **Full-Bleed Viewport & Notch Safe-Area Alignment (`viewport-fit=cover`)**:
  - Full-bleed midnight themes (`#0d0d1a`) require `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">` paired with `min-height: 100dvh;`.
  - Floating action targets (e.g., bottom-right particle toggles) must incorporate dynamic safe area insets: `bottom: max(24px, calc(12px + env(safe-area-inset-bottom, 0px))); right: max(24px, calc(12px + env(safe-area-inset-right, 0px)));` to prevent collision with iOS Home Indicator bars or Android gesture navigation pills.
- **Automated Vestibular Reduced-Motion Suppression**:
  - Users with vestibular disorders or motion sensitivity configure OS-level reduced motion preferences.
  - Pair CSS `@media (prefers-reduced-motion: reduce)` with JS runtime evaluation `window.matchMedia('(prefers-reduced-motion: reduce)')`. When detected, automatically suppress continuous particle loops on startup and synchronize toggle button states (`aria-pressed="false"`) with live change listeners, honoring user comfort effortlessly.
- **Inline SVG Data URI Favicon Standard (Zero 404 Probes)**:
  - Eliminate missing asset 404 console errors on standalone static pages by embedding an inline SVG vector favicon directly into the document `<head>`: `<link rel="icon" href="data:image/svg+xml,...">`.
  - Guarantees 0 network requests, 100% offline longevity, and crisp vector rendering across high-DPI displays.

---

## 2. Workspace Portals, Offline Diagramming, Mobile Markdown & Book Distillation

### 2.1 The Mermaid Raw-Code Leak Trap & Zero-Dependency Native CSS Flowchart Architecture in Offline PWAs

- **The Mermaid Raw-Code Leak Trap in Mobile PWAs**:
  - *The Failure Mode*: Compilers and markdown engines that naively convert Markdown code blocks (`~~~flowchart TD` or `~~~` `mermaid `~~~``) into standard `<pre><code>` tags leak raw, unrendered diagram source code directly onto the user's screen whenever a client-side JavaScript diagram library (such as Mermaid.js) is not present.
  - *The Mobile Viewport Catastrophe*: Even when Mermaid.js is loaded, client-side SVG rendering on 360px mobile smartphone screens frequently degrades the user experience:
    1. Node text labels scale down to unreadable 6px micro-paths.
    2. Horizontal flowcharts force wide page overflow, breaking mobile viewport centering.
    3. The heavy library overhead (~2.5 MB for full Mermaid.js bundle) destroys offline service worker caching budgets and increases cold start latency.
- **The Zero-Dependency Native CSS Stepper & Flowchart Pipeline Pattern**:
  - *The Architecture*: Instead of relying on client-side JS diagram engines, compile flowcharts and decision trees into **semantic, native CSS flex/grid cards**:
    1. **Visual Flow Card (`.visual-flow-step`)**: High-contrast card with golden border-left (`#f59e0b`), epoch/phase pill badge, title with vocalized Arabic/Urdu, and clean explanatory body text.
    2. **Animated Connector Arrow (`.flow-step-arrow`)**: Clean downward arrow (`⬇️`) with subtle keyframe animation, indicating chronological sequence without requiring SVG canvas math.
    3. **Branching Decision Trees (`.decision-tree-card`)**: Responsive 2-column or stacked grid dividing outcomes into color-coded condition badges (`.branch-pill.red` for rejection/weakness, `.branch-pill.green` or `.gold` for acceptance/authenticity).
  - *Benefits*:
    - **100% Offline Durability**: Zero external JavaScript libraries, zero network requests, zero bundle bloat.
    - **Instant 0ms Rendering**: Layout is computed synchronously by the browser's native CSS engine.
    - **Full Viewport Responsiveness**: Adapts smoothly from 320px mobile screens to 4K desktop displays with zero horizontal scroll overflow.
    - **Theme Harmony**: Colors, backgrounds, and borders automatically inherit the reader's active theme (AMOLED Dark, Sepia, or Light).
- **Graceful Fallback in Source Markdown Documents**:
  - In root Markdown reference documents (`.md`), replace unrendered Mermaid code with clean, universal Unicode box-drawing art (`┌─┐`, `│`, `▼`). This guarantees that plain markdown viewers, text editors (such as MarkText), and GitHub repository previews display a neat, readable visual flowchart out of the box without requiring specialized preview extensions.

---

### 2.2 Master App Portal Resilience: Hash Routing, Notch Defenses & Token Sanitization

- **Mobile Hardware Back Button & Hash Routing Invariants**:
  - *The Failure Mode*: When a single-page app shell embeds multiple applications inside an active iframe or stage overlay without updating the top-level URL hash, pressing the Android hardware back button or performing an iOS swipe-back gesture immediately navigates the browser away from the portal back to the previous website, losing application state.
  - *The Architectural Pattern*:
    1. Deep-Link Hash Routing: On launching an application, synchronize the URL hash via `window.location.hash = "app=" + encodeURIComponent(appId);`.
    2. History API State Clearing: On returning to the hub, clear the hash cleanly without page reload via `history.pushState("", document.title, window.location.pathname + window.location.search);`.
    3. Bidirectional Hashchange Listener: Bind `window.addEventListener("hashchange", syncStateFromHash)` so browser forward/backward buttons seamlessly navigate between the launcher hub and the active application stage.
- **Notch Inset Topbar Defense & Dynamic Viewport Height (`100dvh`)**:
  - *The Failure Mode*: On modern notched smartphones (iPhone Dynamic Island, punch-hole cameras), fixed-height navigation bars (`42px`) clip behind the physical camera notch, hiding return buttons and title badges.
  - *The Architectural Solution*:
    - Define safe-area environment variables in `:root`:
      ```css
      --safe-top: env(safe-area-inset-top, 0px);
      --safe-bottom: env(safe-area-inset-bottom, 0px);
      --safe-left: env(safe-area-inset-left, 0px);
      --safe-right: env(safe-area-inset-right, 0px);
      ```
    - Dynamically compute topbar dimensions:
      ```css
      .active-topbar {
        padding: max(6px, var(--safe-top)) max(10px, var(--safe-right)) 6px max(8px, var(--safe-left));
        height: calc(var(--active-header-height) + var(--safe-top));
        min-height: 48px;
      }
      .stage-canvas {
        height: calc(100dvh - var(--active-header-height) - var(--safe-top));
      }
      ```
- **Micro-Hitbox Expansion (`::after`) & Long-Press Threshold Guards**:
  - *The Ergonomics Requirement*: Directive 5 requires minimum $\ge 48\text{px}$ touch target hitboxes. Visual elements like 3-dot menu buttons (`22px`) cannot be physically enlarged without ruining UI aesthetic density.
  - *The Solution*: Use transparent pseudo-elements to expand the invisible hitbox:
    ```css
    .launcher-menu-trigger::after {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      min-width: 48px;
      min-height: 48px;
    }
    ```
  - *Long-Press Timestamp Guard*: When long-pressing on touchscreens to open quick-action sheets, releasing the touch often triggers a trailing `click` event. Guard the click listener with `Date.now() - pressStartTime > 450ms` so that sheet-opening gestures never accidentally fire the underlying `launchApp()` action.
- **Lightweight Cyber-Glass Markdown Viewers for Non-HTML Suites**:
  - *The Problem*: Workstation scripts (PowerShell, Windows batch files, Android Kotlin projects) lack HTML frontends, leaving catalog clusters empty or pointing to raw downloads.
  - *The Architectural Solution*: Deploy a lightweight, zero-dependency Markdown Viewer (`doc_viewer.html?doc=...`) styled with matching Cyber-Glass design tokens. It dynamically fetches and renders `README.md` documents directly inside the active portal stage with safe-area padding, code copy buttons, and responsive tables.
- **Git Push Credential Hygiene & Post-Deployment Config Sanitization**:
  - *The Security Risk*: Automated cloud deployment scripts that configure remote URLs with authentication tokens (e.g., `https://user:token@github.com/...`) inadvertently persist the plaintext token inside `.git/config` on disk.
  - *The Invariant*: Immediately after `git push` completes, re-execute `git remote set-url origin https://github.com/user/repo.git` to strip the personal access token from disk, keeping local workstation repositories completely pristine and leak-free.

---

### 2.3 Mobile-First Markdown Architecture: Native Markwon Rendering Constraints, Math Hygiene & Blockquote Canvas Clipping

- **Native Android Markwon vs. Web Markdown Rendering Constraints**:
  - *The Architectural Limitation*: Mobile Markdown note-taking applications on Android (such as Zettel Notes and Markor) do not render notes using a Chromium `WebView`. Instead, they compile Markdown into a `Spanned` object rendered inside a native Android `android.widget.TextView` powered by the **Markwon** library.
  - *Equal-Column Width Allocation (W / N)*: Unlike browser engines that dynamically balance columns based on content weight or character metrics, Markwon's `TablePlugin` measures the total available canvas width W and naively slices it into N equal-width columns (W / N).
  - *The Column Crushing Failure*: On a standard mobile screen in portrait orientation (e.g. 472px usable width), a 5-column table gives each column only ~91px to 94px. Any word longer than 8–10 characters (e.g., `Intervention`, `Mechanism`, `Decontamination`) cannot fit horizontally, forcing the TextView engine to violently wrap characters mid-word (`Interven-` / `tion`, `Mechan-` / `ism`), turning multi-sentence clinical directives into unreadable vertical strips spanning hundreds of pixels in height.
  - *Web CSS Ignored in Native TextView*: CommonMark and web-oriented solutions such as `<div class="table-responsive" style="overflow-x: auto;">` have **zero effect** inside a native Android `TextView`. Android's native text widget lacks horizontal scroll containers, meaning CSS overflow directives are simply discarded as unhandled HTML tags or stripped completely.
  - *The Mobile Action Card Pattern*: For tabular data with ≥ 4 columns or multi-sentence cells, authors must avoid pipe tables entirely on mobile-targeted documents. Convert dense horizontal matrices into vertical **Tiered Action Cards** using hierarchical Markdown headers (`#### 🥇 Rank 1: ...`) and structured key-value bullet points (`- **Clinical Mechanism**: ...`, `- **Recommended Products**: ...`). This guarantees natural top-to-bottom reading on any mobile screen width with zero horizontal squeezing.

- **Mobile Markdown Math & Symbol Hygiene (Unicode over Raw LaTeX)**:
  - *The LaTeX Anti-Pattern on Mobile*: In academic papers, LaTeX math (`$...$` and `$$...$$`) is standard. However, native mobile Markdown editors prioritize speed, battery conservation, and offline text rendering. Zettel Notes disables inline single-dollar math (`$...$`) by default, and Markor completely lacks a LaTeX parser.
  - *Visual Fragmentation*: When LaTeX is left unrendered, mathematical formulas degrade into noisy, fragmented text strings (e.g., `$[\text{Glucose (mg/dL)} \times \text{Insulin (\mu U/mL)}] / 405$)` or `A score > 2.0`). Furthermore, malformed macros—such as placing the math macro `\mu` inside an ASCII `\text{}` block (`\text{Insulin (\mu U/mL)}`)—fail even if a LaTeX engine is enabled.
  - *Universal UTF-8 Unicode Invariant*: Never format mobile clinical guidelines, diagnostic ratios, or chemical compounds in raw LaTeX. Always use universal UTF-8 Unicode characters that render cleanly and natively in any plain-text viewer, system font, terminal, or mobile app:
    - Replace fractions and formula blocks: `**HOMA-IR = [Glucose (mg/dL) × Insulin (µU/mL)] / 405**`.
    - Replace inequalities: `> 2.0`, `< 1.5`, `≥ 2.0`, `> 2.9`.
    - Replace chemical ions and compounds: `Ca²⁺`, `Mg²⁺`, `Zn²⁺`, `H₂S`, `CH₃SH`, `(CH₃)₂S`, `ClO₂`, `CₙH₂ₙ₊₂`.
    - Replace biological pathways and enzymes: `NF-κB`, `5α-reductase`, `TGF-β₁`, `RAR-β/γ`.

- **Blockquote Table Clipping Physics & Table Un-Nesting Invariant**:
  - *The Indent Shift Problem*: When a Markdown table is nested inside a blockquote (`> | ... |`), Android rendering engines apply a left blockquote margin and vertical accent bar (typically 24px to 28px). This shifts the entire table canvas to the right by ≈ 27px.
  - *Edge Clipping*: On a 472px mobile screen, shifting a full-width table 27px rightwards pushes the rightmost boundary of the table past the screen edge to 499px. Because native `TextView` does not scroll horizontally, the right column gets clipped off-screen by 17px to 27px, truncating critical text (e.g. `"bloo[d]"` and `"Visit [1:]"`).
  - *Cell Escaped Pipe Splitting*: Authors frequently use escaped pipes (`\|`) within table cells to separate clauses. Many Markdown parsers (including mobile implementations) fail to treat `\|` as literal text inside table rows, improperly splitting a 2-column table into 4 to 6 pseudo-columns, or stretching the cell far beyond the viewport.
  - *The Invariant*:
    1. **Un-Nest Tables from Blockquotes**: Never place pipe tables inside blockquotes (`> |`). Tables must be un-nested at the root indentation level.
    2. **Vertical Cell Stacking (`<br>`)**: Replace escaped pipes (`\|`) with HTML line breaks (`<br>`) so that multi-sentence directives, timelines, and product tiers stack vertically inside their designated table cell without horizontal canvas expansion.

---

### 2.4 Universal Non-Fiction Book Distillation Algorithm & Word TOC Inline-Formatting Integrity

- **5-Archetype Non-Fiction Distillation Routing (`nonfiction-book-distiller` Skill)**:
  - *Problem*: Generic "summarize this book" prompts produce shallow, repetitive bullet lists that strip away exact formulas in finance books, mechanisms in science books, or narrative arc in biographies.
  - *Solution Architecture*: Classify every non-fiction book across **5 Archetypes** (with hybrid blending):
    1. **A. Quantitative / Finance / Tech**: Preserve formulas, thresholds, decision matrices; update time-sensitive regional laws/tax rates via web search; build interactive HTML calculators.
    2. **B. Behavioral / Habits / Productivity**: Preserve cue-loop mechanics, triggers, environment levers, scripts; build interactive habit/routine scorecards.
    3. **C. Business / Strategy / Startups**: Preserve strategic frameworks, diagnostic questions, counter-intuitive theses, failure modes; build interactive strategy canvases.
    4. **D. Health / Science / Nutrition**: Preserve physiological mechanisms, exact clinical protocols, biomarkers, evidence grades + disclaimers; build protocol trackers.
    5. **E. History / Biography / Philosophy**: Preserve chronological/thematic arc, turning points, primary quotes, worldview shifts without over-mechanizing; build timeline/quote explorers.
  - *Execution Pipeline*: Local EPUB/PDF extraction (`extract_book.py`) with Web+Knowledge fallback → Short `/grill-me` confirmation gate → Module 0 (1-Page Cheat Sheet) + Re-authored Modules → Digital-First default (`Master Markdown` + `AMOLED HTML` synced to App Portal) + on-demand OpenXML A4/A5 DOCX/PDF (`md_to_docx_pdf.py`).

- **OpenXML Heading Raw-Markdown TOC Leak Trap (`python-docx` + Word COM TOC)**:
  - *The Failure Mode*: When converting Markdown headings (`### 4.1 The Mental Flip: \`Savings = Needs Minus Ego\``) into Word via `doc.add_paragraph(raw_text, style="Heading 2")`, Word's auto-generated Table of Contents (`TOC \o "1-2"`) copies literal Markdown backticks (`` ` ``) and asterisks (`*...*`) straight into the PDF contents page.
  - *The Fix*: Instantiate the heading paragraph empty (`p = doc.add_paragraph(style="Heading 2")`) and populate it using the inline Markdown parser (`add_inline_formatted(p, text, size, color)`), so bold, italic, and monospace styling render cleanly in both body headings and Word's updated TOC.

---

### 2.5 Master App Portal v2.5 Architecture — ISO QR Encoding, Non-Overlapping Touch Zones, Zero-Jank Scroll & Markdown Link Tokenization

- **Touch Hitbox Overlap Trap on Mobile Icon Grids**:
  - *The Failure Mode*: Expanding a corner `⋮` menu button or badge onto a `56×56px` mobile launcher icon via a `48×48px ::after` pseudo-element causes the corner trigger's invisible hitbox to cover 50%–85% of the icon center, hijacking standard 1-tap app launches on phones—even when the trigger itself is hidden with `opacity: 0`.
  - *The Fix*: Keep the entire squircle icon exclusively dedicated to 1-tap `launchApp()`, hide desktop corner triggers on coarse touch viewports (`@media (hover: none), (pointer: coarse) { display: none !important; }`) where 450ms long-press owns context sheets cleanly, and expose non-overlapping explicit action buttons (`Pin`, `Share`, `New Tab`, `Open`) inside switchable **Desktop Bento Cards**.
- **Pure-JS Deterministic ISO/IEC 18004 QR Encoder vs. Fake PRNG Fallbacks & LAN IP Probing**:
  - *The Failure Mode*: Offline SVG QR generators built with pseudo-random dots (`(seed * 9301 + 49297) % 233280`) look like QR codes (`3` finder squares + random checkerboard) yet cannot be scanned by any camera, while sharing a hub button via `State.apps[0]` accidentally generates a QR for the first cataloged app rather than the Portal itself.
  - *The Fix*: Implement a lightweight zero-dependency GF(256) Reed-Solomon ISO QR Model 2 matrix encoder (Versions 1–12, ECC-L, verified to `0` pixel diffs against Python `qrcode`), and have `#btn-top-qr` asynchronously probe `/api/info` on local `server.py` so desktop-to-phone Wi-Fi scans encode the live LAN IP URL rather than `localhost`.
- **Android WebView Scroll Compositor Hygiene & Delegated AI Filtering**:
  - *The Failure Mode*: Combining `background-attachment: fixed` on `body` with stacked `backdrop-filter: blur(16px)` panels and rebuilding 40+ DOM elements + 240+ individual event listeners per keystroke induces scroll jank and input lag on Android devices.
  - *The Fix*: Eliminate `background-attachment: fixed`, reserve `backdrop-filter` strictly for sticky headers/modals, add `content-visibility: auto` on category blocks, pre-index normalized search blobs once at boot, micro-debounce search (`60ms`), bind **container-level delegated event listeners**, and unwind `#app=` URL hashes via `history.back()` so Android hardware Back never loops back into closed apps.
- **`doc_viewer.html` Link-Before-Italic Tokenization & Directive-9 Table Unwrapping**:
  - *The Failure Mode*: Running `_italic_` regexes before parsing Markdown `[label](url)` corrupts snake_case paths (`Essential_PC_Software_Master_Guide.md` becomes malformed `<em>` HTML inside `href`), while early `<`/`&` escaping renders Directive-9 `<div class="table-responsive">`, `<br>`, and `&nbsp;` wrappers as literal markup text.
  - *The Fix*: Strip `<div class="table-responsive">` wrappers, tokenize `<br>` before HTML escaping, extract links into opaque tokens BEFORE applying inline emphasis rules, and rewrite Windows `file:///.../Antigravity Files/*.md` links dynamically into portable `doc_viewer.html?doc=...` SPA navigations.