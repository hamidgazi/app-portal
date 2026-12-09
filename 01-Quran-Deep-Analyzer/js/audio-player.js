/**
 * js/audio-player.js
 * Quran Deep Analyzer — Unified Sacred Audio & Sequential Tartil Controller
 * Single shared HTML5 audio engine across Reader, Duas, and Commands:
 * - Multi-ayah sequential queue playback (e.g. Duas 1:5-7, 2:285-286)
 * - EveryAyah CDN streaming across curated Qaris
 * - Repeat loops (1x / 3x / 5x / continuous) & playback speed (0.75x / 1.0x / 1.25x)
 * - Offline / error non-blocking status toast (zero console-only silent failures)
 */

(function (global) {
  'use strict';

  const RECITERS = {
    alafasy: {
      id: 'alafasy',
      name_en: 'Mishary Rashid Alafasy',
      name_ar: 'مشاري راشد العفاسي',
      quality: '128kbps',
      baseUrl: 'https://everyayah.com/data/Alafasy_128kbps/'
    },
    husary: {
      id: 'husary',
      name_en: 'Mahmoud Khalil Al-Husary (Teacher)',
      name_ar: 'محمود خليل الحصري (معلم تجويد)',
      quality: '128kbps',
      baseUrl: 'https://everyayah.com/data/Husary_128kbps/'
    },
    abdulbasit: {
      id: 'abdulbasit',
      name_en: 'Abdul Basit Abdul Samad',
      name_ar: 'عبد الباسط عبد الصمد (مرتل)',
      quality: '192kbps',
      baseUrl: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/'
    },
    sudais: {
      id: 'sudais',
      name_en: 'Abdurrahmaan As-Sudais',
      name_ar: 'عبد الرحمن السديس',
      quality: '192kbps',
      baseUrl: 'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/'
    },
    minshawi: {
      id: 'minshawi',
      name_en: 'Mohamed Siddiq Al-Minshawi',
      name_ar: 'محمد صديق المنشاوي',
      quality: '128kbps',
      baseUrl: 'https://everyayah.com/data/Minshawy_Murattal_128kbps/'
    }
  };

  function notifyUser(msg, isError) {
    if (typeof window !== 'undefined' && window.AppToast && typeof window.AppToast.show === 'function') {
      window.AppToast.show(msg, isError ? 'error' : 'info');
      return;
    }
    if (typeof document === 'undefined') return;
    let el = document.getElementById('app-global-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-global-toast';
      el.className = 'app-global-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  const AudioTartilCompanion = {
    reciters: RECITERS,
    audio: null,
    preloadAudio: null,
    preloadedUrl: null,
    activeReciter: 'alafasy',
    repeatMode: '1x',       // '1x', '3x', '5x', 'continuous'
    repeatCounter: 0,
    playbackSpeed: 1.0,     // 0.75, 1.0, 1.25, 1.5
    autoScroll: true,
    currentSurahId: 1,
    currentAyahNum: 1,
    isPlaying: false,
    isInitialized: false,
    _mediaSessionBound: false,
    _outsideClickBound: false,

    // Range queue state for sequential multi-ayah recitation (Duas, Directives)
    activeQueue: null,       // null or [{ surahId, ayahNum }]
    queueIndex: 0,
    activeMeta: null,        // { sourceType: 'ayah'|'dua'|'command', serial, label, onStateChange }
    stateListeners: [],

    onStateChange(fn) {
      if (typeof fn === 'function' && !this.stateListeners.includes(fn)) {
        this.stateListeners.push(fn);
      }
    },

    emitState() {
      const payload = {
        isPlaying: this.isPlaying,
        surahId: this.currentSurahId,
        ayahNum: this.currentAyahNum,
        queueIndex: this.queueIndex,
        queueLength: this.activeQueue ? this.activeQueue.length : 1,
        meta: this.activeMeta
      };
      this.stateListeners.forEach(fn => {
        try { fn(payload); } catch (e) {}
      });
      if (this.activeMeta && typeof this.activeMeta.onStateChange === 'function') {
        try { this.activeMeta.onStateChange(payload); } catch (e) {}
      }
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        try {
          window.dispatchEvent(new CustomEvent('quran:audio-state', { detail: payload }));
        } catch (e) {}
      }
    },

    dismissBar() {
      this.stop();
      const bar = document.getElementById('floating-audio-companion');
      if (bar) bar.style.display = 'none';
      if (window.AudioSFX && typeof window.AudioSFX.playClick === 'function') window.AudioSFX.playClick();
    },

    showBar() {
      const bar = document.getElementById('floating-audio-companion');
      if (bar) bar.style.display = 'flex';
    },

    play(surahId, ayahNum) {
      this.showBar();
      return this.playAyah(surahId, ayahNum);
    },

    getAudioUrl(surahId, ayahNum, reciterKey = null) {
      return this.getAyahAudioUrl(surahId, ayahNum, reciterKey);
    },

    init() {
      if (this.isInitialized || typeof window === 'undefined') return;

      try {
        const savedReciter = localStorage.getItem('quran_audio_reciter');
        if (savedReciter && RECITERS[savedReciter]) this.activeReciter = savedReciter;
        const savedRepeat = localStorage.getItem('quran_audio_repeat');
        if (savedRepeat) this.repeatMode = savedRepeat;
        const savedSpeed = localStorage.getItem('quran_audio_speed');
        if (savedSpeed) {
          const parsedSpeed = parseFloat(savedSpeed);
          if ([0.75, 1.0, 1.25, 1.5].includes(parsedSpeed)) this.playbackSpeed = parsedSpeed;
        }
        const savedScroll = localStorage.getItem('quran_audio_autoscroll');
        if (savedScroll === 'false') this.autoScroll = false;
      } catch (e) {}

      this.audio = new Audio();
      this.audio.preload = 'none';
      this.audio.playbackRate = this.playbackSpeed;

      this.preloadAudio = new Audio();
      this.preloadAudio.preload = 'auto';

      this.audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.updateUIState();
        this.syncMediaSession();
        this.emitState();
      });

      this.audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.updateUIState();
        this.syncMediaSession();
        this.emitState();
      });

      this.audio.addEventListener('ended', () => {
        this.handleAyahEnded();
      });

      this.audio.addEventListener('error', () => {
        this.isPlaying = false;
        this.updateUIState();
        this.syncMediaSession();
        this.emitState();
        notifyUser('Unable to stream audio. Check internet connection for EveryAyah CDN.', true);
      });

      this.bindMediaSessionHandlers();
      this.renderPlayerBar();
      this.isInitialized = true;
      console.log('[AudioController] v5.0 Unified Tartil & Hifz Audio Companion ready (5 Qaris).');
    },

    getAyahAudioUrl(surahId, ayahNum, reciterKey = null) {
      const rec = RECITERS[reciterKey || this.activeReciter] || RECITERS.alafasy;
      const sPad = String(surahId).padStart(3, '0');
      const aPad = String(ayahNum).padStart(3, '0');
      return `${rec.baseUrl}${sPad}${aPad}.mp3`;
    },

    stop() {
      if (this.audio) {
        try {
          this.audio.pause();
          this.audio.removeAttribute('src');
        } catch (e) {}
      }
      if (this.preloadAudio) {
        try {
          this.preloadAudio.removeAttribute('src');
        } catch (e) {}
      }
      this.preloadedUrl = null;
      this.isPlaying = false;
      this.activeQueue = null;
      this.queueIndex = 0;
      this.repeatCounter = 0;
      const prevMeta = this.activeMeta;
      this.activeMeta = null;
      if (typeof document !== 'undefined') {
        document.querySelectorAll('.reciting-active').forEach(node => node.classList.remove('reciting-active'));
      }
      this.updateUIState();
      this.syncMediaSession();
      if (prevMeta && typeof prevMeta.onStateChange === 'function') {
        try { prevMeta.onStateChange({ isPlaying: false, meta: null }); } catch (e) {}
      }
      this.emitState();
    },

    getSurahName(sId) {
      const id = parseInt(sId, 10);
      const list = (typeof window !== 'undefined' && (
        (window.CorpusEngine && window.CorpusEngine.surahsTelemetry) ||
        (window.QURAN_BOOT_META && window.QURAN_BOOT_META.surahsTelemetry) ||
        (window.QURAN_CORE_DATA && window.QURAN_CORE_DATA.surahsTelemetry)
      )) || [];
      const found = list.find(x => x.id === id);
      return found && found.name_roman ? found.name_roman : `Surah ${id}`;
    },

    getNextVerseRef() {
      if (this.activeQueue && this.activeQueue.length > 0) {
        if (this.queueIndex + 1 < this.activeQueue.length) {
          return this.activeQueue[this.queueIndex + 1];
        }
        if (this.repeatMode === 'continuous' || (this.repeatMode === '3x' && this.repeatCounter + 1 < 3) || (this.repeatMode === '5x' && this.repeatCounter + 1 < 5)) {
          return this.activeQueue[0];
        }
        return null;
      }
      const maxAyat = this.getCurrentSurahMaxAyat();
      if (this.currentAyahNum < maxAyat) {
        return { surahId: this.currentSurahId, ayahNum: this.currentAyahNum + 1 };
      }
      if (this.currentSurahId < 114) {
        return { surahId: this.currentSurahId + 1, ayahNum: 1 };
      }
      return null;
    },

    prebufferNextAyah() {
      const next = this.getNextVerseRef();
      if (!next) {
        this.preloadedUrl = null;
        return null;
      }
      const nextUrl = this.getAyahAudioUrl(next.surahId, next.ayahNum);
      this.preloadedUrl = nextUrl;
      if (this.preloadAudio) {
        try {
          if (this.preloadAudio.src !== nextUrl) {
            this.preloadAudio.src = nextUrl;
            this.preloadAudio.load();
          }
        } catch (e) {}
      }
      return nextUrl;
    },

    bindMediaSessionHandlers() {
      if (this._mediaSessionBound || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
      this._mediaSessionBound = true;
      const safeSet = (action, fn) => {
        try { navigator.mediaSession.setActionHandler(action, fn); } catch (e) {}
      };
      safeSet('play', () => this.togglePlay());
      safeSet('pause', () => this.togglePlay());
      safeSet('previoustrack', () => this.prevAyah());
      safeSet('nexttrack', () => this.nextAyah());
      safeSet('stop', () => this.dismissBar());
    },

    syncMediaSession() {
      if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
      try {
        navigator.mediaSession.playbackState = this.isPlaying ? 'playing' : 'paused';
        if (typeof window !== 'undefined' && typeof window.MediaMetadata === 'function') {
          const rec = RECITERS[this.activeReciter] || RECITERS.alafasy;
          const sName = this.getSurahName(this.currentSurahId);
          navigator.mediaSession.metadata = new window.MediaMetadata({
            title: `${sName} (${this.currentSurahId}:${this.currentAyahNum})`,
            artist: rec.name_en,
            album: 'Quran Deep Analyzer',
            artwork: [
              { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
              { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }
            ]
          });
        }
      } catch (e) {}
    },

    playRange(surahId, startAyah, endAyah, meta = null) {
      if (!this.audio) this.init();
      const sId = parseInt(surahId, 10);
      const start = parseInt(startAyah, 10) || 1;
      const end = Math.max(start, parseInt(endAyah, 10) || start);

      // Toggle pause/resume if clicking the exact same item currently playing
      if (
        meta &&
        this.activeMeta &&
        this.activeMeta.sourceType === meta.sourceType &&
        this.activeMeta.serial === meta.serial &&
        this.isPlaying
      ) {
        this.stop();
        return false;
      }

      const queue = [];
      for (let a = start; a <= end; a++) {
        queue.push({ surahId: sId, ayahNum: a });
      }

      this.activeQueue = queue;
      this.queueIndex = 0;
      this.repeatCounter = 0;
      this.activeMeta = meta || {
        sourceType: 'range',
        label: start === end ? `Surah ${sId}:${start}` : `Surah ${sId}:${start}-${end}`
      };
      this.showBar();
      this._playQueueItem(0);
      return true;
    },

    playAyah(surahId, ayahNum, meta = null) {
      if (!this.audio) this.init();
      this.activeQueue = null;
      this.queueIndex = 0;
      this.activeMeta = meta || { sourceType: 'ayah', label: `Surah ${surahId}:${ayahNum}` };
      this.currentSurahId = parseInt(surahId, 10);
      this.currentAyahNum = parseInt(ayahNum, 10);
      this.repeatCounter = 0;
      this.showBar();

      return this._playSrc(this.currentSurahId, this.currentAyahNum, true);
    },

    startHifzLoop(surahId, startAyah, endAyah, repeatMode = '3x') {
      const sId = parseInt(surahId, 10) || this.currentSurahId || 1;
      const maxAyat = this.getSurahMaxAyat(sId);
      const from = Math.max(1, Math.min(maxAyat, parseInt(startAyah, 10) || 1));
      const to = Math.max(from, Math.min(maxAyat, parseInt(endAyah, 10) || from));
      if (['1x', '3x', '5x', 'continuous'].includes(repeatMode)) {
        this.repeatMode = repeatMode;
        try { localStorage.setItem('quran_audio_repeat', repeatMode); } catch (e) {}
      }
      const started = this.playRange(sId, from, to, {
        sourceType: 'hifz',
        serial: `${sId}:${from}-${to}`,
        highlightReader: true,
        label: `Hifz ${sId}:${from}${to > from ? '-' + to : ''}`
      });
      return started;
    },

    _playQueueItem(idx) {
      if (!this.activeQueue || idx < 0 || idx >= this.activeQueue.length) {
        this.stop();
        return;
      }
      this.queueIndex = idx;
      const item = this.activeQueue[idx];
      this.currentSurahId = item.surahId;
      this.currentAyahNum = item.ayahNum;
      const highlightReader = !!(this.activeMeta && (this.activeMeta.highlightReader || this.activeMeta.sourceType === 'hifz'));
      this._playSrc(item.surahId, item.ayahNum, highlightReader);
    },

    _playSrc(surahId, ayahNum, highlightReaderCard) {
      const url = this.getAyahAudioUrl(surahId, ayahNum);
      this.audio.src = url;
      this.audio.playbackRate = this.playbackSpeed;
      this.updateUIState();
      this.prebufferNextAyah();
      this.syncMediaSession();

      return this.audio.play().then(() => {
        this.isPlaying = true;
        if (highlightReaderCard) {
          this.highlightActiveAyah(ayahNum);
        }
        this.updateUIState();
        this.syncMediaSession();
        this.emitState();
      }).catch(() => {
        this.isPlaying = false;
        this.updateUIState();
        this.syncMediaSession();
        this.emitState();
        notifyUser(`Audio blocked or offline for ${surahId}:${ayahNum}.`, true);
      });
    },

    togglePlay() {
      if (!this.audio) this.init();
      if (this.isPlaying) {
        this.audio.pause();
      } else if (this.audio.src && !this.audio.src.endsWith('/')) {
        this.audio.play().catch(() => notifyUser('Unable to resume playback.', true));
      } else {
        this.playAyah(this.currentSurahId, this.currentAyahNum);
      }
    },

    nextAyah() {
      if (this.activeQueue && this.activeQueue.length > 0) {
        if (this.queueIndex + 1 < this.activeQueue.length) {
          this._playQueueItem(this.queueIndex + 1);
        } else {
          this.stop();
        }
        return;
      }
      const maxAyat = this.getCurrentSurahMaxAyat();
      if (this.currentAyahNum < maxAyat) {
        this.playAyah(this.currentSurahId, this.currentAyahNum + 1);
      } else if (this.currentSurahId < 114) {
        this.playAyah(this.currentSurahId + 1, 1);
        if (window.CorpusEngine) window.CorpusEngine.loadSurah(this.currentSurahId + 1);
      }
    },

    prevAyah() {
      if (this.activeQueue && this.activeQueue.length > 0) {
        if (this.queueIndex > 0) {
          this._playQueueItem(this.queueIndex - 1);
        }
        return;
      }
      if (this.currentAyahNum > 1) {
        this.playAyah(this.currentSurahId, this.currentAyahNum - 1);
      } else if (this.currentSurahId > 1) {
        const prevSurahId = this.currentSurahId - 1;
        const prevMax = this.getSurahMaxAyat(prevSurahId);
        this.playAyah(prevSurahId, prevMax);
        if (window.CorpusEngine) window.CorpusEngine.loadSurah(prevSurahId);
      }
    },

    handleAyahEnded() {
      // Check range queue first: advance sequentially through all Ayat in range before repeat check
      if (this.activeQueue && this.activeQueue.length > 0) {
        if (this.queueIndex + 1 < this.activeQueue.length) {
          this._playQueueItem(this.queueIndex + 1);
          return;
        }
        // Finished whole range — check range repeat mode
        let targetRepeats = 1;
        if (this.repeatMode === '3x') targetRepeats = 3;
        else if (this.repeatMode === '5x') targetRepeats = 5;
        else if (this.repeatMode === 'continuous') targetRepeats = Infinity;

        this.repeatCounter++;
        if (this.repeatCounter < targetRepeats) {
          this._playQueueItem(0);
          return;
        }
        const endedMeta = this.activeMeta;
        this.stop();
        if (endedMeta && typeof endedMeta.onEnded === 'function') {
          try { endedMeta.onEnded(); } catch (e) {}
        }
        return;
      }

      // Single ayah loop check (Reader mode)
      let targetRepeats = 1;
      if (this.repeatMode === '3x') targetRepeats = 3;
      else if (this.repeatMode === '5x') targetRepeats = 5;
      else if (this.repeatMode === 'continuous') targetRepeats = Infinity;

      this.repeatCounter++;
      if (this.repeatCounter < targetRepeats) {
        this.audio.currentTime = 0;
        this.audio.play().catch(() => {});
        return;
      }

      this.repeatCounter = 0;
      this.nextAyah();
    },

    setReciter(reciterKey) {
      if (RECITERS[reciterKey]) {
        this.activeReciter = reciterKey;
        try { localStorage.setItem('quran_audio_reciter', reciterKey); } catch (e) {}
        this.preloadedUrl = null;
        if (this.isPlaying) {
          if (this.activeQueue) {
            this._playQueueItem(this.queueIndex);
          } else {
            this.playAyah(this.currentSurahId, this.currentAyahNum, this.activeMeta);
          }
        }
        this.syncMediaSession();
        this.updateUIState();
      }
    },

    cycleRepeatMode() {
      const modes = ['1x', '3x', '5x', 'continuous'];
      const nextIdx = (modes.indexOf(this.repeatMode) + 1) % modes.length;
      this.repeatMode = modes[nextIdx];
      this.repeatCounter = 0;
      try { localStorage.setItem('quran_audio_repeat', this.repeatMode); } catch (e) {}
      this.prebufferNextAyah();
      this.updateUIState();
    },

    cycleSpeed() {
      const speeds = [0.75, 1.0, 1.25, 1.5];
      const nextIdx = (speeds.indexOf(this.playbackSpeed) + 1) % speeds.length;
      this.playbackSpeed = speeds[nextIdx];
      if (this.audio) this.audio.playbackRate = this.playbackSpeed;
      try { localStorage.setItem('quran_audio_speed', String(this.playbackSpeed)); } catch (e) {}
      this.updateUIState();
    },

    toggleAutoScroll() {
      this.autoScroll = !this.autoScroll;
      try { localStorage.setItem('quran_audio_autoscroll', String(this.autoScroll)); } catch (e) {}
      this.updateUIState();
      notifyUser(this.autoScroll ? 'Auto-follow active verse ON' : 'Auto-follow active verse OFF');
      return this.autoScroll;
    },

    getCurrentSurahMaxAyat() {
      return this.getSurahMaxAyat(this.currentSurahId);
    },

    getSurahMaxAyat(sId) {
      if (window.CorpusEngine && window.CorpusEngine.surahsTelemetry) {
        const s = window.CorpusEngine.surahsTelemetry.find(x => x.id === sId);
        if (s && s.total_ayat) return s.total_ayat;
      }
      return 286;
    },

    highlightActiveAyah(ayahNum) {
      if (typeof document === 'undefined') return;
      if (window.CorpusEngine && typeof window.CorpusEngine.ensureAyahRendered === 'function') {
        window.CorpusEngine.ensureAyahRendered(ayahNum);
      }
      document.querySelectorAll('.ayah-card.reciting-active, .reciting-active').forEach(node => {
        node.classList.remove('reciting-active');
      });
      const target = document.getElementById(`ayah-node-${ayahNum}`);
      if (target) {
        target.classList.add('reciting-active');
        if (this.autoScroll) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    },

    toggleHifzPopover(forceOpen) {
      if (typeof document === 'undefined') return;
      const pop = document.getElementById('audio-hifz-popover');
      const btn = document.getElementById('audio-hifz-btn');
      if (!pop) return;
      const willOpen = typeof forceOpen === 'boolean' ? forceOpen : !pop.classList.contains('open');
      if (willOpen) {
        const maxAyat = this.getCurrentSurahMaxAyat();
        const fromInp = document.getElementById('hifz-from-input');
        const toInp = document.getElementById('hifz-to-input');
        if (fromInp) {
          fromInp.max = String(maxAyat);
          fromInp.value = String(this.currentAyahNum || 1);
        }
        if (toInp) {
          toInp.max = String(maxAyat);
          toInp.value = String(Math.min(maxAyat, (this.currentAyahNum || 1) + 2));
        }
      }
      pop.classList.toggle('open', willOpen);
      if (btn) btn.classList.toggle('active', willOpen);
    },

    renderPlayerBar() {
      if (typeof document === 'undefined') return;
      let bar = document.getElementById('floating-audio-companion');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'floating-audio-companion';
        bar.className = 'audio-companion-bar';
        document.body.appendChild(bar);
      }
      bar.style.display = this.isPlaying ? 'flex' : 'none';

      bar.innerHTML = `
        <div class="audio-companion-inner">
          <div class="audio-meta-wrap">
            <span class="audio-wave-anim" aria-hidden="true">
              <span></span><span></span><span></span>
            </span>
            <div class="audio-info-texts">
              <span class="audio-verse-label" id="audio-bar-verse-label">Surah ${this.currentSurahId}:${this.currentAyahNum}</span>
              <select class="audio-reciter-select" id="audio-reciter-select" aria-label="Select Qari Reciter">
                <option value="alafasy" ${this.activeReciter === 'alafasy' ? 'selected' : ''}>Mishary Alafasy</option>
                <option value="husary" ${this.activeReciter === 'husary' ? 'selected' : ''}>Al-Husary (Teacher)</option>
                <option value="abdulbasit" ${this.activeReciter === 'abdulbasit' ? 'selected' : ''}>Abdul Basit</option>
                <option value="sudais" ${this.activeReciter === 'sudais' ? 'selected' : ''}>As-Sudais</option>
                <option value="minshawi" ${this.activeReciter === 'minshawi' ? 'selected' : ''}>Al-Minshawi</option>
              </select>
            </div>
          </div>

          <div class="audio-controls-wrap">
            <button type="button" class="audio-control-btn" id="audio-prev-btn" aria-label="Previous Ayah" title="Previous Ayah">⏮</button>
            <button type="button" class="audio-control-btn play-btn" id="audio-play-btn" aria-label="Play or Pause Recitation" title="Play / Pause">▶</button>
            <button type="button" class="audio-control-btn" id="audio-next-btn" aria-label="Next Ayah" title="Next Ayah">⏭</button>
          </div>

          <div class="audio-toggles-wrap">
            <button type="button" class="audio-pill-toggle" id="audio-repeat-btn" title="Repeat Mode">
              <span id="audio-repeat-label">${this.repeatMode === 'continuous' ? '🔁' : '🔂 ' + this.repeatMode}</span>
            </button>
            <button type="button" class="audio-pill-toggle" id="audio-speed-btn" title="Playback Speed">
              <span id="audio-speed-label">${this.playbackSpeed}x</span>
            </button>
            <button type="button" class="audio-pill-toggle ${this.autoScroll ? 'active' : ''}" id="audio-follow-btn" title="Auto-Scroll Active Verse">
              <span id="audio-follow-label">${this.autoScroll ? '🎯 Follow' : '⏸ Follow'}</span>
            </button>
            <button type="button" class="audio-pill-toggle" id="audio-hifz-btn" title="A-B Verse Memorization Loop">
              <span>🔁 Hifz</span>
            </button>
          </div>

          <button type="button" class="audio-bar-close-btn" id="audio-bar-close" title="Stop & Close Player" aria-label="Stop & Close Player">✕</button>
        </div>
        <div class="audio-hifz-popover" id="audio-hifz-popover" role="dialog" aria-label="A-B Hifz Memorization Loop">
          <div class="hifz-pop-row">
            <span class="hifz-pop-title">🔁 A–B Hifz Loop</span>
            <button type="button" class="hifz-pop-close" id="hifz-pop-close" aria-label="Close Hifz Loop">✕</button>
          </div>
          <div class="hifz-pop-fields">
            <label>From <input type="number" id="hifz-from-input" min="1" max="286" value="1" aria-label="Hifz From Ayah"></label>
            <label>To <input type="number" id="hifz-to-input" min="1" max="286" value="3" aria-label="Hifz To Ayah"></label>
            <label>Repeat
              <select id="hifz-repeat-select" aria-label="Hifz Repeat Count">
                <option value="3x" selected>3×</option>
                <option value="5x">5×</option>
                <option value="continuous">∞ Loop</option>
              </select>
            </label>
            <button type="button" class="hifz-start-btn" id="hifz-start-btn">▶ Start</button>
          </div>
        </div>
      `;

      const bind = (id, ev, fn) => {
        const node = document.getElementById(id);
        if (node) node.addEventListener(ev, fn);
      };

      bind('audio-play-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.togglePlay();
      });
      bind('audio-prev-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.prevAyah();
      });
      bind('audio-next-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.nextAyah();
      });
      bind('audio-reciter-select', 'change', (e) => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.setReciter(e.target.value);
      });
      bind('audio-repeat-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.cycleRepeatMode();
      });
      bind('audio-speed-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.cycleSpeed();
      });
      bind('audio-follow-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.toggleAutoScroll();
      });
      bind('audio-hifz-btn', 'click', (e) => {
        e.stopPropagation();
        if (window.AudioSFX) window.AudioSFX.playClick();
        this.toggleHifzPopover();
      });
      bind('hifz-pop-close', 'click', () => {
        this.toggleHifzPopover(false);
      });
      bind('hifz-start-btn', 'click', () => {
        if (window.AudioSFX) window.AudioSFX.playClick();
        const fromV = document.getElementById('hifz-from-input')?.value || 1;
        const toV = document.getElementById('hifz-to-input')?.value || fromV;
        const repV = document.getElementById('hifz-repeat-select')?.value || '3x';
        this.toggleHifzPopover(false);
        this.startHifzLoop(this.currentSurahId, fromV, toV, repV);
      });
      bind('audio-bar-close', 'click', () => this.dismissBar());

      if (!this._outsideClickBound) {
        this._outsideClickBound = true;
        document.addEventListener('click', (e) => {
          const pop = document.getElementById('audio-hifz-popover');
          if (pop && pop.classList.contains('open') && !e.target.closest('#floating-audio-companion')) {
            this.toggleHifzPopover(false);
          }
        });
      }
    },

    updateUIState() {
      if (typeof document === 'undefined') return;

      const playBtn = document.getElementById('audio-play-btn');
      const bar = document.getElementById('floating-audio-companion');
      const label = document.getElementById('audio-bar-verse-label');
      const repeatLabel = document.getElementById('audio-repeat-label');
      const speedLabel = document.getElementById('audio-speed-label');
      const followBtn = document.getElementById('audio-follow-btn');
      const followLabel = document.getElementById('audio-follow-label');
      const reciterSel = document.getElementById('audio-reciter-select');

      if (playBtn) playBtn.innerHTML = this.isPlaying ? '⏸' : '▶';
      if (bar) {
        bar.classList.toggle('playing', this.isPlaying);
      }
      if (reciterSel && reciterSel.value !== this.activeReciter) {
        reciterSel.value = this.activeReciter;
      }
      if (label) {
        if (this.activeQueue && this.activeQueue.length > 1) {
          const prefix = this.activeMeta && this.activeMeta.label ? `${this.activeMeta.label} • ` : '';
          label.textContent = `${prefix}${this.currentSurahId}:${this.currentAyahNum} (${this.queueIndex + 1}/${this.activeQueue.length})`;
        } else if (this.activeMeta && this.activeMeta.label && this.activeMeta.sourceType !== 'ayah') {
          label.textContent = this.activeMeta.label;
        } else {
          label.textContent = `Surah ${this.currentSurahId}:${this.currentAyahNum}`;
        }
      }
      if (repeatLabel) repeatLabel.textContent = this.repeatMode === 'continuous' ? '🔁' : '🔂 ' + this.repeatMode;
      if (speedLabel) speedLabel.textContent = `${this.playbackSpeed}x`;
      if (followBtn) followBtn.classList.toggle('active', this.autoScroll);
      if (followLabel) followLabel.textContent = this.autoScroll ? '🎯 Follow' : '⏸ Follow';
    }
  };

  global.AudioTartilCompanion = AudioTartilCompanion;
  global.AudioController = AudioTartilCompanion;
  global.RECITERS = RECITERS;

})(typeof window !== 'undefined' ? window : this);
