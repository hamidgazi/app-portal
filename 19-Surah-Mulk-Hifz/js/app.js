(function () {
  'use strict';

  const STORAGE_KEY = 'surah_mulk_hifz_v1';

  const RECITERS = {
    husary: {
      id: 'husary',
      label: 'Al-Husary (Teacher)',
      baseUrl: 'https://everyayah.com/data/Husary_128kbps/'
    },
    alafasy: {
      id: 'alafasy',
      label: 'Mishary Alafasy',
      baseUrl: 'https://everyayah.com/data/Alafasy_128kbps/'
    },
    abdulbasit: {
      id: 'abdulbasit',
      label: 'Abdul Basit',
      baseUrl: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/'
    }
  };

  const SPEEDS = [0.75, 0.85, 1.0];
  const LOOPS = ['1x', '3x', '5x', 'inf'];

  const WAQF_GUIDE = {
    '\u0615': { sym: 'ؕ', name: 'Waqf Mutlaq (Tah)', roman: 'Baat mukammal ho gayi — yahan thheherna behtar hai.', en: 'Absolute Stop — Sentence thought is complete; recommended to pause.' },
    '\u06DA': { sym: 'ۚ', name: 'Waqf Jaiz (Jeem)', roman: 'Thheherna aur milana dono jaiz hain.', en: 'Permissible Stop — Pausing or continuing are both valid.' },
    '\u06D9': { sym: 'ۙ', name: 'La Waqf (La)', roman: 'Yahan mat rukein, aage mila kar padhein (siwaye ayat ke aakhir ke).', en: 'Do Not Stop — Meaning continues; link smoothly to the next word.' },
    '\u06D6': { sym: 'ۖ', name: 'Waqf Mujawwaz (Za)', roman: 'Mila kar padhna behtar hai, zaroorat par thheher sakte hain.', en: 'Prefer to Continue — Joining is better, though pausing is allowed.' },
    '\u06D7': { sym: 'ۗ', name: 'Waqf Murakhkhas (Sad)', roman: 'Saans tootne par thheherne ki rukhsat hai.', en: 'License Pause — Permissible to stop if short on breath.' },
    '\u06D8': { sym: 'ۘ', name: 'Waqf Lazim (Meem)', roman: 'Yahan thheherna zaroori hai taake ma’na na badle.', en: 'Compulsory Stop — Must stop here to preserve exact meaning.' },
    '\u06E0': { sym: '۠', name: 'Ruku / End Marker', roman: 'Ruku ya section mukammal — yahan sukoon se rukein.', en: 'Section / Ruku End — Clean pause and reflection marker.' }
  };

  const RITUAL_STEPS = [
    { id: 'sabqi', title: '1. Sabqi Warmup (0–3 min)', desc: 'Recite the last 2–3 days’ ayahs once looking, once from memory.' },
    { id: 'listen', title: '2. Listen & Track 3× (3–5 min)', desc: 'Play Al-Husary at 0.85x or 1.0x while tracing every harakah & Waqf mark silently.' },
    { id: 'hook', title: '3. Mind-Map Hook (5–6 min)', desc: 'Read the English + Roman Urdu hook and locate today’s ayah inside its Act.' },
    { id: 'chunk', title: '4. 3-3-3 Chunk Build (6–10 min)', desc: 'Recite each chunk 3× looking + 3× eyes closed, then combine with Blur Mode.' },
    { id: 'velcro', title: '5. Velcro Stitch (10–12 min)', desc: 'Recite [End of previous ayah] → [Start of today’s ayah] 3× from memory.' },
    { id: 'manzil', title: '6. Rolling Manzil (12–18 min)', desc: 'Recite your active block using First-Words Clue or Full Blur mode.' },
    { id: 'sunnah', title: '7. Night Sunnah Seal (18–20 min)', desc: 'Put the screen down, pray Witr or lie down, and recite all memorized ayahs by heart.' }
  ];

  const defaultState = {
    currentDay: 1,
    completedDays: [],
    memorizedAyahs: [],
    ritualChecks: {},
    activeTab: 'tonight',
    recallRange: 'today',
    recallMode: 'show',
    translationMode: 'hook',
    reciter: 'husary',
    speed: 0.85,
    loop: '3x',
    muted: false,
    daylight: false,
    expandedActs: [1, 2, 3, 4, 5]
  };

  let state = loadState();
  const DATA = window.SURAH_MULK_DATA || { surah: {}, acts: [], ayat: [], days: [], traps: [] };
  const ayahByNum = {};
  (DATA.ayat || []).forEach(a => { ayahByNum[a.number] = a; });

  // Audio Runtime
  const audioEl = new Audio();
  audioEl.preload = 'none';
  let audioState = {
    isPlaying: false,
    currentAyah: 1,
    loopRemaining: 1,
    queue: [],
    queuePos: 0
  };

  // Timer Runtime (20:00 = 1200s)
  let timerState = {
    secondsLeft: 1200,
    running: false,
    intervalId: null
  };

  // Procedural Non-Musical Web Audio SFX (Directive 7)
  let audioCtx = null;
  function playSfx(type) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'done' || type === 'timer') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      }
    } catch (e) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaultState, parsed);
    } catch (e) {
      return Object.assign({}, defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function showToast(msg) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatArabicWithWaqf(arabicText, ayahNum) {
    let t = String(arabicText || '').trim();
    // Strip trailing hyphen/pause cluster right before medallion
    t = t.replace(/[\s\-\u0615\u06D6-\u06DC\u06DF-\u06EB]+$/, '');
    const waqfRegex = /([\u0615\u06D6-\u06DC\u06E0])/g;
    const escaped = escapeHtml(t).replace(waqfRegex, (m) => {
      return `<span class="quran-waqf-inline-mark" data-waqf="${m}" role="button" tabindex="0" title="Tap for pause rule">${m}</span>`;
    });
    return `${escaped} <span class="quran-ayah-stop-mark" title="Ayah ${ayahNum}"><span class="quran-ayah-stop-num">${ayahNum}</span></span>`;
  }

  function renderMaskedArabic(ayahObj, mode) {
    const num = ayahObj.number;
    if (mode === 'chunk' && Array.isArray(ayahObj.chunks)) {
      return ayahObj.chunks.map((c, idx) => {
        const prefix = idx === ayahObj.chunks.length - 1 ? ` <span class="quran-ayah-stop-mark"><span class="quran-ayah-stop-num">${num}</span></span>` : '';
        return `<span class="chunk-line">${escapeHtml(c)}${prefix}</span>`;
      }).join('');
    }
    if (mode === 'first2' || mode === 'blur') {
      const cleanTokens = String(ayahObj.arabic || '').trim().split(/\s+/);
      const htmlTokens = cleanTokens.map((tok, i) => {
        if (mode === 'first2' && i < 2) {
          return `<span class="blur-token revealed">${escapeHtml(tok)}</span>`;
        }
        return `<span class="blur-token masked" data-reveal-token="1">${escapeHtml(tok)}</span>`;
      }).join(' ');
      return `${htmlTokens} <span class="quran-ayah-stop-mark"><span class="quran-ayah-stop-num">${num}</span></span>`;
    }
    if (mode === 'velcro') {
      const prev = ayahByNum[num - 1];
      const prevCue = prev
        ? prev.arabic.trim().split(/\s+/).slice(-3).join(' ')
        : 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ';
      const tokens = String(ayahObj.arabic || '').trim().split(/\s+/).map(tok =>
        `<span class="blur-token masked" data-reveal-token="1">${escapeHtml(tok)}</span>`
      ).join(' ');
      return `<div style="font-size:0.75em;color:var(--gold);margin-bottom:6px;">🔗 From Ayah ${num - 1 || 'Bismillah'}: ${escapeHtml(prevCue)} …</div>${tokens} <span class="quran-ayah-stop-mark"><span class="quran-ayah-stop-num">${num}</span></span>`;
    }
    return formatArabicWithWaqf(ayahObj.arabic, num);
  }

  function buildAyahCard(ayahObj, options) {
    const opts = options || {};
    const num = ayahObj.number;
    const isMem = state.memorizedAyahs.includes(num);
    const isPlaying = audioState.isPlaying && audioState.currentAyah === num;
    const mode = opts.maskMode || 'show';
    const transMode = opts.translationMode || state.translationMode;

    let transHtml = '';
    if (transMode === 'hook' || transMode === 'all') {
      transHtml += `<div class="hook-banner">
        <div class="hook-en">🎯 ${escapeHtml(ayahObj.hookEn)}</div>
        <div class="hook-ur">${escapeHtml(ayahObj.hookUr)}</div>
      </div>`;
    }
    if (transMode === 'en' || transMode === 'all') {
      transHtml += `<div class="meta-row"><div class="meta-label">English</div>${escapeHtml(ayahObj.en)}</div>`;
    }
    if (transMode === 'ur' || transMode === 'all') {
      transHtml += `<div class="meta-row"><div class="meta-label">Urdu (Kanzul Irfan)</div><div class="urdu-text">${escapeHtml(ayahObj.ur)}</div></div>`;
    }

    const revealBtn = (mode === 'blur' || mode === 'first2' || mode === 'velcro')
      ? `<button type="button" class="btn btn-sm" data-action="reveal-card" data-ayah="${num}">👁️ Reveal All</button>`
      : '';

    return `
      <article class="ayah-card ${isMem ? 'memorized' : ''} ${isPlaying ? 'playing' : ''}" id="ayah-card-${num}" data-ayah-card="${num}">
        <div class="ayah-card-top">
          <div class="btn-row">
            <span class="pill pill-gold">Ayah ${num} · ${ayahObj.wordCount}w</span>
            <span class="pill">Act ${ayahObj.act}</span>
          </div>
          <div class="btn-row">
            ${revealBtn}
            <button type="button" class="btn btn-sm ${isPlaying ? 'btn-primary' : ''}" data-action="play-ayah" data-ayah="${num}">
              ${isPlaying ? '⏸ Playing' : '▶ Listen'}
            </button>
            <button type="button" class="btn btn-sm ${isMem ? 'btn-emerald' : ''}" data-action="toggle-mem" data-ayah="${num}">
              ${isMem ? '✓ Memorized' : 'Mark Done'}
            </button>
          </div>
        </div>
        <div class="ayah-arabic-box">${renderMaskedArabic(ayahObj, mode)}</div>
        ${transHtml}
        <div class="meta-details">
          <div class="meta-row"><div class="meta-label">Tajweed &amp; Waqf Focus</div>${escapeHtml(ayahObj.tajweed)}</div>
          <div class="meta-row"><div class="meta-label">Velcro Bridge → Next</div>${escapeHtml(ayahObj.velcro)}</div>
        </div>
      </article>
    `;
  }

  // Audio Engine
  function getAyahUrl(ayahNum) {
    const rec = RECITERS[state.reciter] || RECITERS.husary;
    const padded = String(ayahNum).padStart(3, '0');
    return `${rec.baseUrl}067${padded}.mp3`;
  }

  function getLoopCount() {
    if (state.loop === '3x') return 3;
    if (state.loop === '5x') return 5;
    if (state.loop === 'inf') return 9999;
    return 1;
  }

  function playAyah(ayahNum, queueList) {
    const aNum = Math.max(1, Math.min(30, Number(ayahNum) || 1));
    if (Array.isArray(queueList) && queueList.length > 0) {
      audioState.queue = queueList.slice();
      audioState.queuePos = Math.max(0, audioState.queue.indexOf(aNum));
    } else {
      audioState.queue = [aNum];
      audioState.queuePos = 0;
    }
    audioState.currentAyah = aNum;
    audioState.loopRemaining = getLoopCount();
    startCurrentTrack();
  }

  function startCurrentTrack() {
    const url = getAyahUrl(audioState.currentAyah);
    audioEl.src = url;
    audioEl.playbackRate = state.speed;
    audioEl.play().then(() => {
      audioState.isPlaying = true;
      updateAudioUI();
      highlightPlayingCards();
    }).catch(() => {
      audioState.isPlaying = false;
      updateAudioUI();
      showToast('Audio requires internet (EveryAyah CDN). Try tapping Play again when online.');
    });
  }

  function togglePlayPause() {
    playSfx('click');
    if (audioState.isPlaying) {
      audioEl.pause();
      audioState.isPlaying = false;
      updateAudioUI();
      highlightPlayingCards();
      return;
    }
    if (audioEl.src) {
      audioEl.playbackRate = state.speed;
      audioEl.play().then(() => {
        audioState.isPlaying = true;
        updateAudioUI();
        highlightPlayingCards();
      }).catch(() => startCurrentTrack());
    } else {
      const dayObj = getCurrentDayObj();
      const startAyah = (dayObj && dayObj.targetAyahs.length) ? dayObj.targetAyahs[0] : 1;
      playAyah(startAyah, [startAyah]);
    }
  }

  audioEl.addEventListener('ended', () => {
    if (audioState.loopRemaining > 1) {
      audioState.loopRemaining -= 1;
      audioEl.currentTime = 0;
      audioEl.playbackRate = state.speed;
      audioEl.play().catch(() => {});
      updateAudioUI();
      return;
    }
    if (audioState.queuePos + 1 < audioState.queue.length) {
      audioState.queuePos += 1;
      audioState.currentAyah = audioState.queue[audioState.queuePos];
      audioState.loopRemaining = getLoopCount();
      startCurrentTrack();
      return;
    }
    audioState.isPlaying = false;
    updateAudioUI();
    highlightPlayingCards();
  });

  audioEl.addEventListener('error', () => {
    audioState.isPlaying = false;
    updateAudioUI();
    highlightPlayingCards();
    showToast('Audio stream unavailable offline. Use visual chunks & blur recall!');
  });

  function updateAudioUI() {
    const titleEl = document.getElementById('audio-dock-title');
    const subEl = document.getElementById('audio-dock-sub');
    const playBtn = document.getElementById('audio-btn-play');
    const speedBtn = document.getElementById('audio-btn-speed');
    const loopBtn = document.getElementById('audio-btn-loop');
    const qariBtn = document.getElementById('audio-btn-qari');
    const rec = RECITERS[state.reciter] || RECITERS.husary;

    if (titleEl) titleEl.textContent = `Ayah ${audioState.currentAyah} · ${rec.label}`;
    if (subEl) {
      const loopLabel = state.loop === 'inf' ? '∞ Loop' : `${audioState.loopRemaining} left (${state.loop})`;
      subEl.textContent = audioState.isPlaying ? `Playing at ${state.speed}x · ${loopLabel}` : `Paused · ${state.speed}x · Loop ${state.loop}`;
    }
    if (playBtn) playBtn.textContent = audioState.isPlaying ? '⏸' : '▶';
    if (speedBtn) speedBtn.textContent = `${state.speed}x`;
    if (loopBtn) loopBtn.textContent = state.loop === 'inf' ? '∞' : state.loop;
    if (qariBtn) qariBtn.textContent = state.reciter === 'husary' ? 'Husary' : (state.reciter === 'alafasy' ? 'Alafasy' : 'Basit');
  }

  function highlightPlayingCards() {
    document.querySelectorAll('[data-ayah-card]').forEach(el => {
      const n = Number(el.getAttribute('data-ayah-card'));
      el.classList.toggle('playing', audioState.isPlaying && n === audioState.currentAyah);
      const btn = el.querySelector('[data-action="play-ayah"]');
      if (btn) btn.textContent = (audioState.isPlaying && n === audioState.currentAyah) ? '⏸ Playing' : '▶ Listen';
    });
  }

  function getCurrentDayObj() {
    return (DATA.days || []).find(d => d.day === state.currentDay) || (DATA.days || [])[0];
  }

  // Renderers
  function renderProgressHeader() {
    const pct = Math.round((state.completedDays.length / 30) * 100);
    const fill = document.getElementById('header-progress-fill');
    const text = document.getElementById('header-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (text) text.textContent = `${state.completedDays.length}/30 Days · ${state.memorizedAyahs.length}/30 Ayahs (${pct}%)`;
  }

  function renderTonightTab() {
    const container = document.getElementById('tab-tonight');
    if (!container) return;
    const dayObj = getCurrentDayObj();
    if (!dayObj) return;

    const isDayDone = state.completedDays.includes(dayObj.day);
    const dayKey = `day_${dayObj.day}`;
    const checks = state.ritualChecks[dayKey] || [];
    const targetList = dayObj.targetAyahs.length ? dayObj.targetAyahs : [];
    const revStart = dayObj.reviewRange[0];
    const revEnd = dayObj.reviewRange[dayObj.reviewRange.length - 1];
    const revList = [];
    for (let i = revStart; i <= revEnd; i++) revList.push(i);

    const mins = String(Math.floor(timerState.secondsLeft / 60)).padStart(2, '0');
    const secs = String(timerState.secondsLeft % 60).padStart(2, '0');

    const ritualHtml = RITUAL_STEPS.map(step => {
      const done = checks.includes(step.id);
      return `
        <div class="ritual-item ${done ? 'done' : ''}" data-action="toggle-ritual" data-step="${step.id}">
          <div class="ritual-check">${done ? '✓' : ''}</div>
          <div>
            <div class="ritual-text-main">${escapeHtml(step.title)}</div>
            <div class="ritual-text-sub">${escapeHtml(step.desc)}</div>
          </div>
        </div>
      `;
    }).join('');

    let targetCardsHtml = '';
    if (dayObj.isCheckpoint || dayObj.isKhatam) {
      targetCardsHtml = `
        <div class="card card-emerald">
          <div class="section-title">
            <span>${dayObj.isKhatam ? '🏆 Grand Khatam Night!' : '🛡️ Checkpoint Consolidation Night'}</span>
            <span class="pill pill-emerald">Zero New Ayahs</span>
          </div>
          <p style="margin:6px 0 12px;color:var(--text-muted);">${escapeHtml(dayObj.reviewNote)}</p>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" data-action="open-recall-range" data-start="${revStart}" data-end="${revEnd}">
              🧠 Launch Blur Test (Ayahs ${revStart}–${revEnd})
            </button>
            <button type="button" class="btn" data-action="play-range" data-start="${revStart}" data-end="${revEnd}">
              🔊 Play Ayahs ${revStart}–${revEnd}
            </button>
          </div>
        </div>
      `;
    } else {
      targetCardsHtml = `
        <div class="btn-row" style="margin-bottom:10px;justify-content:space-between;">
          <span class="pill pill-gold">Today's Sabaq: Ayah${targetList.length > 1 ? 's' : ''} ${targetList.join(' & ')}</span>
          <div class="btn-row">
            <button type="button" class="btn btn-sm" data-action="play-range" data-start="${targetList[0]}" data-end="${targetList[targetList.length - 1]}">🔊 Loop Sabaq</button>
            <button type="button" class="btn btn-sm" data-action="open-recall-range" data-start="${revStart}" data-end="${revEnd}">🧠 Sabqi (${revStart}–${revEnd})</button>
          </div>
        </div>
        ${targetList.map(n => buildAyahCard(ayahByNum[n], { maskMode: 'show', translationMode: state.translationMode })).join('')}
      `;
    }

    container.innerHTML = `
      <div class="card card-gold">
        <div class="day-hero">
          <button type="button" class="day-nav-btn" data-action="prev-day" aria-label="Previous Day">‹</button>
          <div class="day-hero-center">
            <div class="day-hero-kicker">Night ${dayObj.day} of 30 · ${escapeHtml(dayObj.load)}</div>
            <div class="day-hero-title">${escapeHtml(dayObj.title)}</div>
          </div>
          <button type="button" class="day-nav-btn" data-action="next-day" aria-label="Next Day">›</button>
        </div>
        <div class="btn-row" style="justify-content:space-between;">
          <span class="pill pill-cyan">📚 ${escapeHtml(dayObj.reviewNote)}</span>
          <button type="button" class="btn ${isDayDone ? 'btn-emerald' : 'btn-primary'}" data-action="toggle-day-done" data-day="${dayObj.day}">
            ${isDayDone ? `✓ Day ${dayObj.day} Completed` : `Complete Day ${dayObj.day}`}
          </button>
        </div>
        <div class="timer-box">
          <div>
            <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700;">NIGHT SUNNAH SESSION TIMER</div>
            <div class="timer-readout" id="session-timer-readout">${mins}:${secs}</div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-sm ${timerState.running ? 'btn-primary' : ''}" data-action="timer-toggle">
              ${timerState.running ? '⏸ Pause' : '▶ Start 20m'}
            </button>
            <button type="button" class="btn btn-sm" data-action="timer-reset">↺ Reset</button>
          </div>
        </div>
      </div>

      ${targetCardsHtml}

      <div class="card">
        <div class="ritual-header" data-action="noop">
          <span>🕯️ 20-Min Pre-Sleep Hifz Checklist</span>
          <span class="pill pill-emerald">${checks.length}/${RITUAL_STEPS.length} Done</span>
        </div>
        <div class="ritual-list">${ritualHtml}</div>
      </div>
    `;
  }

  function renderMindMapTab() {
    const container = document.getElementById('tab-mindmap');
    if (!container) return;

    const dayObj = getCurrentDayObj();
    const todayAyahs = dayObj ? dayObj.targetAyahs : [];

    const renderAct = (act) => {
      const start = act.ayahRange[0];
      const end = act.ayahRange[1];
      const expanded = state.expandedActs.includes(act.id);
      let memCount = 0;
      const chips = [];
      for (let n = start; n <= end; n++) {
        const a = ayahByNum[n];
        const done = state.memorizedAyahs.includes(n);
        if (done) memCount++;
        const isToday = todayAyahs.includes(n);
        chips.push(`
          <button type="button" class="ayah-map-chip ${done ? 'done' : ''} ${isToday ? 'today' : ''}" data-action="jump-ayah" data-ayah="${n}">
            <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:0.84rem;">
              <span style="color:${done ? 'var(--emerald)' : 'var(--gold)'};">Ayah ${n}</span>
              <span style="font-size:0.72rem;color:var(--text-muted);">${a.wordCount}w ${done ? '✓' : ''}</span>
            </div>
            <div style="font-size:0.77rem;color:var(--text);line-height:1.3;">${escapeHtml(a.hookEn)}</div>
          </button>
        `);
      }

      return `
        <div class="act-node" style="border-left-color:${act.themeColor};">
          <div class="act-node-header" data-action="toggle-act" data-act="${act.id}">
            <div>
              <div style="font-weight:800;font-size:0.95rem;">${escapeHtml(act.title)}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(act.subtitleUr)}</div>
            </div>
            <div class="btn-row">
              <span class="pill ${memCount === (end - start + 1) ? 'pill-emerald' : ''}">${memCount}/${end - start + 1}</span>
              <span class="pill">${expanded ? '▾' : '▸'}</span>
            </div>
          </div>
          ${expanded ? `
            <div style="font-size:0.82rem;color:var(--text-muted);margin:6px 0 8px;">${escapeHtml(act.storyBeat)}</div>
            <div class="btn-row" style="margin-bottom:6px;">
              <button type="button" class="btn btn-sm" data-action="play-range" data-start="${start}" data-end="${end}">🔊 Play Act ${act.id}</button>
              <button type="button" class="btn btn-sm" data-action="open-recall-range" data-start="${start}" data-end="${end}">🧠 Blur Drill Act ${act.id}</button>
            </div>
            <div class="ayah-chip-grid">${chips.join('')}</div>
          ` : ''}
        </div>
      `;
    };

    const ruku1Acts = (DATA.acts || []).filter(a => a.ruku === 1);
    const ruku2Acts = (DATA.acts || []).filter(a => a.ruku === 2);

    container.innerHTML = `
      <div class="card card-gold">
        <div class="section-title">
          <span>🗺️ 5-Act Visual Mind Map (30 Ayahs · 2 Ruku)</span>
          <span class="pill pill-gold">Tap any Ayah to Drill</span>
        </div>
        <p style="margin:0;font-size:0.85rem;color:var(--text-muted);">
          Surah Al-Mulk flows as 5 dramatic scenes. When you memorize by scene instead of isolated words, your mind always knows what comes next.
        </p>
      </div>

      <div class="mindmap-ruku-box">
        <div class="mindmap-ruku-head">
          <strong>📖 RUKU 1 — Ayahs 1–14 (Creation &amp; Hellfire Accountability)</strong>
          <button type="button" class="btn btn-sm" data-action="play-range" data-start="1" data-end="14">🔊 Play Ruku 1</button>
        </div>
        ${ruku1Acts.map((a, idx) => renderAct(a) + (idx === 0 ? '<div class="act-flow-arrow">⬇ Contrast: Flawless Sky vs Hellfire</div>' : '')).join('')}
      </div>

      <div class="mindmap-ruku-box">
        <div class="mindmap-ruku-head">
          <strong>📖 RUKU 2 — Ayahs 15–30 (Submissive Earth &amp; The 6 Quls)</strong>
          <button type="button" class="btn btn-sm" data-action="play-range" data-start="15" data-end="30">🔊 Play Ruku 2</button>
        </div>
        ${ruku2Acts.map((a, idx) => renderAct(a) + (idx < ruku2Acts.length - 1 ? '<div class="act-flow-arrow">⬇</div>' : '')).join('')}
      </div>
    `;
  }

  function getRecallAyahNumbers() {
    const dayObj = getCurrentDayObj();
    if (state.recallRange === 'today') {
      if (dayObj && dayObj.targetAyahs.length) return dayObj.targetAyahs;
      if (dayObj) {
        const arr = [];
        for (let i = dayObj.reviewRange[0]; i <= dayObj.reviewRange[dayObj.reviewRange.length - 1]; i++) arr.push(i);
        return arr;
      }
    }
    const ranges = {
      act1: [1, 5], act2: [6, 14], ruku1: [1, 14],
      act3: [15, 21], act4: [22, 27], act5: [28, 30], ruku2: [15, 30], all: [1, 30]
    };
    const r = ranges[state.recallRange] || [1, 30];
    const out = [];
    for (let i = r[0]; i <= r[1]; i++) out.push(i);
    return out;
  }

  function renderRecallTab() {
    const container = document.getElementById('tab-recall');
    if (!container) return;

    const nums = getRecallAyahNumbers();
    const rangeOptions = [
      { id: 'today', label: `Day ${state.currentDay}` },
      { id: 'act1', label: 'Act 1 (1–5)' },
      { id: 'act2', label: 'Act 2 (6–14)' },
      { id: 'ruku1', label: 'Ruku 1 (1–14)' },
      { id: 'act3', label: 'Act 3 (15–21)' },
      { id: 'act4', label: 'Act 4 (22–27)' },
      { id: 'act5', label: 'Act 5 (28–30)' },
      { id: 'all', label: 'Full (1–30)' }
    ];
    const maskModes = [
      { id: 'show', label: '👁️ Full Text' },
      { id: 'chunk', label: '✂️ Chunks' },
      { id: 'first2', label: '🔑 First 2 Words' },
      { id: 'blur', label: '🌫️ Blur Recall' },
      { id: 'velcro', label: '🔗 Velcro Stitch' }
    ];
    const transModes = [
      { id: 'hook', label: 'Hooks' },
      { id: 'en', label: 'English' },
      { id: 'ur', label: 'Urdu' },
      { id: 'all', label: 'All' },
      { id: 'none', label: 'Arabic Only' }
    ];

    container.innerHTML = `
      <div class="card card-gold">
        <div class="section-title">
          <span>🧠 Active Recall &amp; Blur Lab</span>
          <button type="button" class="btn btn-sm btn-primary" data-action="play-range" data-start="${nums[0]}" data-end="${nums[nums.length - 1]}">
            🔊 Play ${nums[0]}–${nums[nums.length - 1]}
          </button>
        </div>
        <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700;margin-bottom:6px;">RANGE</div>
        <div class="chip-row">
          ${rangeOptions.map(o => `<button type="button" class="chip ${state.recallRange === o.id ? 'active' : ''}" data-action="set-recall-range" data-val="${o.id}">${o.label}</button>`).join('')}
        </div>
        <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700;margin-bottom:6px;">MEMORY MASK (TAP BLURRED WORDS TO PEEK)</div>
        <div class="chip-row">
          ${maskModes.map(m => `<button type="button" class="chip ${state.recallMode === m.id ? 'active' : ''}" data-action="set-recall-mode" data-val="${m.id}">${m.label}</button>`).join('')}
        </div>
        <div style="font-size:0.76rem;color:var(--text-muted);font-weight:700;margin-bottom:6px;">MEANING LAYER</div>
        <div class="chip-row" style="margin-bottom:0;">
          ${transModes.map(t => `<button type="button" class="chip ${state.translationMode === t.id ? 'active' : ''}" data-action="set-trans-mode" data-val="${t.id}">${t.label}</button>`).join('')}
        </div>
      </div>

      ${nums.map(n => buildAyahCard(ayahByNum[n], { maskMode: state.recallMode, translationMode: state.translationMode })).join('')}
    `;
  }

  function renderTrapsTab() {
    const container = document.getElementById('tab-traps');
    if (!container) return;

    const trapsHtml = (DATA.traps || []).map(trap => {
      const itemsHtml = trap.items.map(it => `
        <div class="meta-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="flex:1;min-width:200px;">
            <div style="font-family:var(--font-ar);font-size:1.35rem;direction:rtl;unicode-bidi:isolate;text-align:right;color:var(--gold);line-height:1.9;">${escapeHtml(it.cue)}</div>
            <div style="font-size:0.82rem;color:var(--text);margin-top:2px;"><strong>Ayah ${it.ayah}:</strong> ${escapeHtml(it.note)}</div>
          </div>
          <button type="button" class="btn btn-sm" data-action="play-ayah" data-ayah="${it.ayah}">▶ A${it.ayah}</button>
        </div>
      `).join('');
      return `
        <div class="card">
          <div class="section-title">
            <span>⚠️ ${escapeHtml(trap.title)}</span>
            <span class="pill pill-rose">${escapeHtml(trap.badge)}</span>
          </div>
          <p style="margin:4px 0 10px;font-size:0.84rem;color:var(--text-muted);">${escapeHtml(trap.summary)}</p>
          <div class="meta-details" style="margin-top:0;">${itemsHtml}</div>
        </div>
      `;
    }).join('');

    const waqfCards = Object.values(WAQF_GUIDE).map(w => `
      <div class="meta-row">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-family:'AlMushafWaqf',serif;font-size:1.7rem;color:var(--gold);min-width:34px;text-align:center;">${w.sym}</span>
          <div>
            <div style="font-weight:700;font-size:0.88rem;">${escapeHtml(w.name)}</div>
            <div style="font-size:0.8rem;color:var(--text);">${escapeHtml(w.roman)}</div>
            <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(w.en)}</div>
          </div>
        </div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="card card-gold">
        <div class="section-title">
          <span>⚡ Mutashabihat &amp; Confusion Traps</span>
          <span class="pill pill-rose">7 High-Risk Zones</span>
        </div>
        <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">
          Almost every Hifz slip in Surah Mulk happens on these 7 repeating patterns. Tap ▶ to hear them side-by-side.
        </p>
      </div>
      ${trapsHtml}
      <div class="card">
        <div class="section-title"><span>🛑 Indo-Pak Waqf Pause Signs (Quick Key)</span></div>
        <div class="meta-details">${waqfCards}</div>
      </div>
    `;
  }

  function renderPlanTab() {
    const container = document.getElementById('tab-plan');
    if (!container) return;

    const tiles = (DATA.days || []).map(d => {
      const done = state.completedDays.includes(d.day);
      const cur = state.currentDay === d.day;
      return `
        <button type="button" class="day-tile ${done ? 'done' : ''} ${cur ? 'current' : ''} ${d.isCheckpoint ? 'checkpoint' : ''}" data-action="select-day" data-day="${d.day}">
          <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
            <span style="font-weight:800;font-size:0.85rem;color:${done ? 'var(--emerald)' : 'var(--gold)'};">Day ${d.day}</span>
            <span style="font-size:0.75rem;">${done ? '✅' : (d.isCheckpoint ? '🛡️' : (d.isKhatam ? '🏆' : '📖'))}</span>
          </div>
          <div style="font-size:0.78rem;font-weight:700;color:var(--text);line-height:1.25;">${escapeHtml(d.load)}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.25;">${escapeHtml(d.title.split('—')[1] || d.title)}</div>
        </button>
      `;
    }).join('');

    container.innerHTML = `
      <div class="card card-gold">
        <div class="section-title">
          <span>📅 30-Day Master Roadmap</span>
          <span class="pill pill-emerald">${state.completedDays.length}/30 Completed</span>
        </div>
        <p style="margin:0 0 10px;font-size:0.84rem;color:var(--text-muted);">
          Tap any day to load it into your Tonight coach. Days 7, 13, 20, and 29 are zero-new-ayah consolidation checkpoints.
        </p>
        <div class="btn-row">
          <button type="button" class="btn btn-sm" data-action="reset-progress">↺ Reset Progress</button>
        </div>
      </div>
      <div class="days-grid">${tiles}</div>
    `;
  }

  function renderActiveTab() {
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `tab-${state.activeTab}`);
    });
    document.querySelectorAll('.nav-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === state.activeTab);
    });
    if (state.activeTab === 'tonight') renderTonightTab();
    else if (state.activeTab === 'mindmap') renderMindMapTab();
    else if (state.activeTab === 'recall') renderRecallTab();
    else if (state.activeTab === 'traps') renderTrapsTab();
    else if (state.activeTab === 'plan') renderPlanTab();
    renderProgressHeader();
    updateAudioUI();
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();
    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openWaqfModal(sym) {
    const info = WAQF_GUIDE[sym];
    const backdrop = document.getElementById('waqf-modal-backdrop');
    const body = document.getElementById('waqf-modal-body');
    if (!backdrop || !body || !info) return;
    body.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
        <span style="font-family:'AlMushafWaqf',serif;font-size:2.2rem;color:var(--gold);">${info.sym}</span>
        <div>
          <div style="font-weight:800;font-size:1rem;">${escapeHtml(info.name)}</div>
          <div style="font-size:0.82rem;color:var(--gold);">${escapeHtml(info.roman)}</div>
        </div>
      </div>
      <p style="margin:0 0 14px;font-size:0.86rem;color:var(--text-muted);">${escapeHtml(info.en)}</p>
      <button type="button" class="btn btn-primary" style="width:100%;" id="waqf-modal-close-btn">Got It</button>
    `;
    backdrop.classList.add('show');
    const closeBtn = document.getElementById('waqf-modal-close-btn');
    if (closeBtn) closeBtn.onclick = () => backdrop.classList.remove('show');
  }

  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      // 1. Reveal blurred word token
      const tok = e.target.closest('[data-reveal-token]');
      if (tok) {
        tok.classList.toggle('masked');
        tok.classList.toggle('revealed');
        playSfx('click');
        return;
      }

      // 2. Waqf mark popover
      const waqfEl = e.target.closest('[data-waqf]');
      if (waqfEl) {
        playSfx('click');
        openWaqfModal(waqfEl.getAttribute('data-waqf'));
        return;
      }

      // 3. Bottom nav tabs
      const navBtn = e.target.closest('.nav-tab');
      if (navBtn) {
        playSfx('click');
        switchTab(navBtn.getAttribute('data-tab'));
        return;
      }

      // 4. Data-action delegation
      const actEl = e.target.closest('[data-action]');
      if (!actEl) return;
      const action = actEl.getAttribute('data-action');

      if (action === 'prev-day') {
        playSfx('click');
        state.currentDay = Math.max(1, state.currentDay - 1);
        saveState();
        renderTonightTab();
      } else if (action === 'next-day') {
        playSfx('click');
        state.currentDay = Math.min(30, state.currentDay + 1);
        saveState();
        renderTonightTab();
      } else if (action === 'toggle-ritual') {
        const stepId = actEl.getAttribute('data-step');
        const key = `day_${state.currentDay}`;
        const list = state.ritualChecks[key] ? state.ritualChecks[key].slice() : [];
        const idx = list.indexOf(stepId);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(stepId);
        state.ritualChecks[key] = list;
        saveState();
        playSfx(idx >= 0 ? 'click' : 'done');
        renderTonightTab();
      } else if (action === 'toggle-day-done') {
        const d = Number(actEl.getAttribute('data-day'));
        const dayObj = (DATA.days || []).find(x => x.day === d);
        const idx = state.completedDays.indexOf(d);
        if (idx >= 0) {
          state.completedDays.splice(idx, 1);
          playSfx('click');
        } else {
          state.completedDays.push(d);
          if (dayObj && dayObj.targetAyahs) {
            dayObj.targetAyahs.forEach(an => {
              if (!state.memorizedAyahs.includes(an)) state.memorizedAyahs.push(an);
            });
          }
          playSfx('done');
          showToast(d === 30 ? 'MashaAllah! 30-Day Surah Al-Mulk Khatam Completed!' : `Day ${d} locked in! May Allah bless your Hifz.`);
          if (d < 30) state.currentDay = d + 1;
        }
        saveState();
        renderActiveTab();
      } else if (action === 'toggle-mem') {
        const aNum = Number(actEl.getAttribute('data-ayah'));
        const idx = state.memorizedAyahs.indexOf(aNum);
        if (idx >= 0) {
          state.memorizedAyahs.splice(idx, 1);
          playSfx('click');
        } else {
          state.memorizedAyahs.push(aNum);
          playSfx('done');
        }
        saveState();
        renderActiveTab();
      } else if (action === 'play-ayah') {
        playSfx('click');
        const aNum = Number(actEl.getAttribute('data-ayah'));
        if (audioState.isPlaying && audioState.currentAyah === aNum) {
          togglePlayPause();
        } else {
          playAyah(aNum, [aNum]);
        }
      } else if (action === 'play-range') {
        playSfx('click');
        const s = Number(actEl.getAttribute('data-start'));
        const en = Number(actEl.getAttribute('data-end'));
        const q = [];
        for (let i = s; i <= en; i++) q.push(i);
        playAyah(s, q);
      } else if (action === 'reveal-card') {
        playSfx('click');
        const card = document.getElementById(`ayah-card-${actEl.getAttribute('data-ayah')}`);
        if (card) {
          card.querySelectorAll('.blur-token.masked').forEach(t => {
            t.classList.remove('masked');
            t.classList.add('revealed');
          });
        }
      } else if (action === 'toggle-act') {
        playSfx('click');
        const actId = Number(actEl.getAttribute('data-act'));
        const idx = state.expandedActs.indexOf(actId);
        if (idx >= 0) state.expandedActs.splice(idx, 1);
        else state.expandedActs.push(actId);
        saveState();
        renderMindMapTab();
      } else if (action === 'jump-ayah') {
        playSfx('click');
        const aNum = Number(actEl.getAttribute('data-ayah'));
        const actObj = (DATA.acts || []).find(ac => aNum >= ac.ayahRange[0] && aNum <= ac.ayahRange[1]);
        state.recallRange = actObj ? `act${actObj.id}` : 'all';
        state.recallMode = 'show';
        saveState();
        switchTab('recall');
        setTimeout(() => {
          const card = document.getElementById(`ayah-card-${aNum}`);
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      } else if (action === 'open-recall-range') {
        playSfx('click');
        const s = Number(actEl.getAttribute('data-start'));
        const en = Number(actEl.getAttribute('data-end'));
        if (s === 1 && en === 5) state.recallRange = 'act1';
        else if (s === 6 && en === 14) state.recallRange = 'act2';
        else if (s === 1 && en === 14) state.recallRange = 'ruku1';
        else if (s === 15 && en === 21) state.recallRange = 'act3';
        else if (s === 22 && en === 27) state.recallRange = 'act4';
        else if (s === 28 && en === 30) state.recallRange = 'act5';
        else if (s === 1 && en === 30) state.recallRange = 'all';
        else state.recallRange = 'today';
        state.recallMode = 'blur';
        saveState();
        switchTab('recall');
      } else if (action === 'set-recall-range') {
        playSfx('click');
        state.recallRange = actEl.getAttribute('data-val');
        saveState();
        renderRecallTab();
      } else if (action === 'set-recall-mode') {
        playSfx('click');
        state.recallMode = actEl.getAttribute('data-val');
        saveState();
        renderRecallTab();
      } else if (action === 'set-trans-mode') {
        playSfx('click');
        state.translationMode = actEl.getAttribute('data-val');
        saveState();
        renderRecallTab();
      } else if (action === 'select-day') {
        playSfx('click');
        state.currentDay = Number(actEl.getAttribute('data-day'));
        saveState();
        switchTab('tonight');
      } else if (action === 'reset-progress') {
        if (confirm('Reset your 30-day checklist and memorized ayah markers?')) {
          state.currentDay = 1;
          state.completedDays = [];
          state.memorizedAyahs = [];
          state.ritualChecks = {};
          saveState();
          playSfx('click');
          renderActiveTab();
          showToast('Progress reset to Day 1.');
        }
      } else if (action === 'timer-toggle') {
        playSfx('click');
        if (timerState.running) {
          clearInterval(timerState.intervalId);
          timerState.running = false;
        } else {
          timerState.running = true;
          timerState.intervalId = setInterval(() => {
            if (timerState.secondsLeft > 0) {
              timerState.secondsLeft -= 1;
              const ro = document.getElementById('session-timer-readout');
              if (ro) {
                const m = String(Math.floor(timerState.secondsLeft / 60)).padStart(2, '0');
                const s = String(timerState.secondsLeft % 60).padStart(2, '0');
                ro.textContent = `${m}:${s}`;
              }
            } else {
              clearInterval(timerState.intervalId);
              timerState.running = false;
              playSfx('timer');
              showToast('20-Min Night Session Complete! Seal it without the screen.');
              renderTonightTab();
            }
          }, 1000);
        }
        renderTonightTab();
      } else if (action === 'timer-reset') {
        playSfx('click');
        clearInterval(timerState.intervalId);
        timerState.running = false;
        timerState.secondsLeft = 1200;
        renderTonightTab();
      }
    });

    const backdrop = document.getElementById('waqf-modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('show');
      });
    }
  }

  function bindHeaderAndDockControls() {
    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        playSfx('click');
        state.daylight = !state.daylight;
        document.body.classList.toggle('theme-daylight', state.daylight);
        themeBtn.textContent = state.daylight ? '🌙' : '☀️';
        saveState();
      });
    }

    const sfxBtn = document.getElementById('btn-sfx-toggle');
    if (sfxBtn) {
      sfxBtn.addEventListener('click', () => {
        state.muted = !state.muted;
        sfxBtn.textContent = state.muted ? '🔇' : '🔔';
        saveState();
        if (!state.muted) playSfx('click');
      });
    }

    const playBtn = document.getElementById('audio-btn-play');
    if (playBtn) playBtn.addEventListener('click', togglePlayPause);

    const prevBtn = document.getElementById('audio-btn-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        playSfx('click');
        const nextA = Math.max(1, audioState.currentAyah - 1);
        playAyah(nextA, [nextA]);
      });
    }

    const nextBtn = document.getElementById('audio-btn-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        playSfx('click');
        const nextA = Math.min(30, audioState.currentAyah + 1);
        playAyah(nextA, [nextA]);
      });
    }

    const speedBtn = document.getElementById('audio-btn-speed');
    if (speedBtn) {
      speedBtn.addEventListener('click', () => {
        playSfx('click');
        const idx = (SPEEDS.indexOf(state.speed) + 1) % SPEEDS.length;
        state.speed = SPEEDS[idx];
        audioEl.playbackRate = state.speed;
        saveState();
        updateAudioUI();
        showToast(`Speed set to ${state.speed}x`);
      });
    }

    const loopBtn = document.getElementById('audio-btn-loop');
    if (loopBtn) {
      loopBtn.addEventListener('click', () => {
        playSfx('click');
        const idx = (LOOPS.indexOf(state.loop) + 1) % LOOPS.length;
        state.loop = LOOPS[idx];
        audioState.loopRemaining = getLoopCount();
        saveState();
        updateAudioUI();
        showToast(`Ayah repeat set to ${state.loop === 'inf' ? 'Infinite Loop' : state.loop}`);
      });
    }

    const qariBtn = document.getElementById('audio-btn-qari');
    if (qariBtn) {
      qariBtn.addEventListener('click', () => {
        playSfx('click');
        const keys = Object.keys(RECITERS);
        const idx = (keys.indexOf(state.reciter) + 1) % keys.length;
        state.reciter = keys[idx];
        saveState();
        updateAudioUI();
        showToast(`Reciter: ${RECITERS[state.reciter].label}`);
        if (audioState.isPlaying) startCurrentTrack();
      });
    }
  }

  // Defensive Isolated Bootloader (Directive 5)
  function bootModule(name, fn) {
    try {
      fn();
    } catch (err) {
      console.error(`[SurahMulkHifz:${name}] initialization failed:`, err);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bootModule('ThemeInit', () => {
      document.body.classList.toggle('theme-daylight', !!state.daylight);
      const tb = document.getElementById('btn-theme-toggle');
      const sb = document.getElementById('btn-sfx-toggle');
      if (tb) tb.textContent = state.daylight ? '🌙' : '☀️';
      if (sb) sb.textContent = state.muted ? '🔇' : '🔔';
    });

    bootModule('Events', bindGlobalEvents);
    bootModule('DockControls', bindHeaderAndDockControls);
    bootModule('InitialRender', renderActiveTab);

    bootModule('ServiceWorker', () => {
      if ('serviceWorker' in navigator && location.protocol !== 'file:') {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    });
  });
})();
