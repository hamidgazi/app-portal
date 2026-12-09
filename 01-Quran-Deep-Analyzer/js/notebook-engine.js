/**
 * js/notebook-engine.js
 * Quran Deep Analyzer Version 2.0 — Personal Research Notebook & Tadabbur Studio
 * Allows scholars and students to curate thematic dossiers, attach personal reflection notes
 * to any Ayah, categorize with tags, and export complete Markdown research dossiers.
 */

(function (global) {
  'use strict';

  const DEFAULT_FOLDERS = [
    { id: 'patience', name: 'Patience & Fortitude', icon: '🌿', color: '#10b981' },
    { id: 'duas', name: 'Quranic Duas', icon: '🤲', color: '#fbbf24' },
    { id: 'ethics', name: 'Manners & Ethics', icon: '🌸', color: '#f43f5e' },
    { id: 'reflection', name: 'Deep Reflections', icon: '💡', color: '#38bdf8' },
    { id: 'miracles', name: 'Linguistic & Cosmic Wonders', icon: '🔭', color: '#c084fc' }
  ];

  const LEGACY_FOLDER_NAMES = {
    patience: 'Patience & Fortitude',
    duas: 'Quranic Duas',
    ethics: 'Manners & Ethics',
    reflection: 'Deep Reflections',
    miracles: 'Linguistic & Cosmic Wonders'
  };

  const NotebookEngine = {
    folders: [],
    notes: [],
    activeFolderId: 'all',
    activeVault: 'notes',
    searchQuery: '',
    isInitialized: false,
    _vaultToken: 0,

    init() {
      if (this.isInitialized || typeof window === 'undefined') return;

      this.loadFromStorage();
      this.render();
      this.isInitialized = true;
      if (typeof window.addEventListener === 'function') {
        window.addEventListener('quran:bookmarks-changed', () => {
          if (typeof document === 'undefined') return;
          const tab = document.getElementById('tab-notebook');
          if (this.isInitialized && tab && tab.classList.contains('active')) this.render();
        });
      }
      console.log('[NotebookEngine] ✓ Version 2.0 Tadabbur Research Studio mounted.');
    },

    loadFromStorage() {
      try {
        const rawF = localStorage.getItem('quran_v2_notebook_folders');
        const parsed = rawF ? JSON.parse(rawF) : [...DEFAULT_FOLDERS];
        this.folders = parsed.map(f => ({
          ...f,
          name: LEGACY_FOLDER_NAMES[f.id] || f.name
        }));
      } catch (e) {
        this.folders = [...DEFAULT_FOLDERS];
      }

      try {
        const rawN = localStorage.getItem('quran_v2_notebook_notes');
        this.notes = rawN ? JSON.parse(rawN) : [];
      } catch (e) {
        this.notes = [];
      }
    },

    openForAyah(surahId, ayahNum, defaultFolder = 'reflection') {
      if (typeof window.switchAppTab === 'function') {
        window.switchAppTab('notebook');
      }
      if (!this.isInitialized) {
        this.init();
      } else {
        this.render();
      }
      const drawer = document.getElementById('notebook-creator-drawer');
      const sInput = document.getElementById('note-surah-input');
      const aInput = document.getElementById('note-ayah-input');
      const fSelect = document.getElementById('note-folder-select');
      const textEl = document.getElementById('note-text-input');
      if (drawer) drawer.style.display = 'block';
      if (sInput) sInput.value = surahId || 1;
      if (aInput) aInput.value = ayahNum || 1;
      if (fSelect && defaultFolder) fSelect.value = defaultFolder;
      if (textEl) setTimeout(() => textEl.focus(), 60);
    },

    openAyahNoteCreator(surahId, ayahNum, defaultFolder) {
      return this.openForAyah(surahId, ayahNum, defaultFolder);
    },

    saveToStorage() {
      try {
        localStorage.setItem('quran_v2_notebook_folders', JSON.stringify(this.folders));
        localStorage.setItem('quran_v2_notebook_notes', JSON.stringify(this.notes));
      } catch (e) {}
    },

    addFolder(name, icon = '📁', color = '#fbbf24') {
      const id = 'f_' + Date.now();
      const folder = { id, name, icon, color };
      this.folders.push(folder);
      this.saveToStorage();
      this.render();
      return folder;
    },

    createFolder(name, color = '#fbbf24', desc = '') {
      return this.addFolder(name, '📁', color);
    },

    saveNote(dataOrSurah, ayahNum, text, tags, folderId) {
      if (typeof dataOrSurah === 'object' && dataOrSurah !== null) {
        const d = dataOrSurah;
        return this.addNote(d.surahId, d.ayahNum, d.body || d.text || d.title, d.tags || [], d.folderId);
      }
      return this.addNote(dataOrSurah, ayahNum, text, tags, folderId);
    },

    searchNotes(query) {
      if (!query) return this.notes;
      const q = query.toLowerCase();
      return this.notes.filter(n =>
        (n.text && n.text.toLowerCase().includes(q)) ||
        (n.tags && n.tags.some(t => t.toLowerCase().includes(q))) ||
        `surah ${n.surahId}:${n.ayahNum}`.includes(q)
      );
    },

    generateMarkdownDossier() {
      return this.exportMarkdownDossier();
    },

    addNote(surahId, ayahNum, text, tags = [], folderId = 'reflection') {
      const id = 'note_' + Date.now();
      const cleanTags = Array.isArray(tags) ? tags : String(tags).split(',').map(t => t.trim()).filter(Boolean);
      const note = {
        id,
        surahId: parseInt(surahId, 10),
        ayahNum: parseInt(ayahNum, 10),
        text: text.trim(),
        tags: cleanTags,
        folderId: folderId || 'reflection',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.notes.unshift(note);
      this.saveToStorage();
      this.render();
      return note;
    },

    deleteNote(noteId) {
      this.notes = this.notes.filter(n => n.id !== noteId);
      this.saveToStorage();
      this.render();
    },

    getNotesForAyah(surahId, ayahNum) {
      return this.notes.filter(n => n.surahId === parseInt(surahId, 10) && n.ayahNum === parseInt(ayahNum, 10));
    },

    exportMarkdownDossier() {
      const dateStr = new Date().toLocaleDateString('en-GB');
      let md = `# 📖 Quran Deep Analyzer — Personal Tadabbur Research Dossier\n\n`;
      md += `*Generated on: ${dateStr} | Total Study Notes: ${this.notes.length} | Thematic Folders: ${this.folders.length}*\n\n`;
      md += `---\n\n`;

      this.folders.forEach(f => {
        const fNotes = this.notes.filter(n => n.folderId === f.id);
        if (fNotes.length === 0) return;

        md += `## ${f.icon} ${f.name}\n\n`;

        fNotes.forEach((n, idx) => {
          md += `### ${idx + 1}. Surah ${n.surahId}:${n.ayahNum}\n`;
          if (n.tags && n.tags.length > 0) {
            md += `*Tags: ${n.tags.map(t => '`' + t + '`').join(' ')}*\n\n`;
          }
          md += `> **Personal Reflection & Tadabbur:**\n> ${n.text.replace(/\n/g, '\n> ')}\n\n`;
          md += `---\n\n`;
        });
      });

      // Trigger download
      if (typeof document !== 'undefined') {
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Quran_Tadabbur_Dossier_${Date.now()}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      return md;
    },

    render() {
      if (typeof document === 'undefined') return;
      const container = document.getElementById('notebook-studio-mount');
      if (!container) return;

      if (this.activeVault && this.activeVault !== 'notes') {
        this.renderSavedView(container);
        return;
      }

      const totalNotes = this.notes.length;
      const filteredNotes = this.notes.filter(n => {
        const matchesFolder = (this.activeFolderId === 'all' || n.folderId === this.activeFolderId);
        const matchesSearch = !this.searchQuery ||
          n.text.toLowerCase().includes(this.searchQuery) ||
          String(n.surahId).includes(this.searchQuery) ||
          String(n.ayahNum).includes(this.searchQuery) ||
          (n.tags && n.tags.some(t => t.toLowerCase().includes(this.searchQuery)));
        return matchesFolder && matchesSearch;
      });

      container.innerHTML = `
        <div class="notebook-studio-container">
          ${this.buildVaultSwitcherHtml()}
          <!-- Notebook Executive KPI Bar -->
          <div class="notebook-kpi-ribbon">
            <div class="kpi-pill">
              <span class="kpi-num">${totalNotes}</span>
              <span class="kpi-label">Study Notes</span>
            </div>
            <div class="kpi-pill">
              <span class="kpi-num">${this.folders.length}</span>
              <span class="kpi-label">Folders</span>
            </div>
            <div class="kpi-pill">
              <span class="kpi-num">${new Set(this.notes.map(n => n.surahId)).size}</span>
              <span class="kpi-label">Surahs Studied</span>
            </div>
            <button type="button" class="kpi-pill gold export-btn" id="notebook-export-btn" title="Export Markdown Dossier">
              <span class="kpi-num">📥 Export</span>
              <span class="kpi-label">Markdown Dossier</span>
            </button>
          </div>

          <!-- Thematic Folders Navigation Ribbon -->
          <div class="notebook-folders-ribbon" id="notebook-folders-ribbon">
            <button type="button" class="module-tab-btn ${this.activeFolderId === 'all' ? 'active' : ''}" data-fid="all">
              <span>All Notes</span>
              <span class="module-tab-badge">${totalNotes}</span>
            </button>
            ${this.folders.map(f => {
              const count = this.notes.filter(n => n.folderId === f.id).length;
              return `
                <button type="button" class="module-tab-btn ${this.activeFolderId === f.id ? 'active' : ''}" data-fid="${f.id}">
                  <span>${f.icon}</span>
                  <span>${f.name}</span>
                  <span class="module-tab-badge">${count}</span>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Notebook Search & Note Creator Toolbar -->
          <div class="notebook-toolbar">
            <div class="search-input-wrap">
              <span class="search-icon">🔍</span>
              <input type="text" id="notebook-search-input" class="manners-search-field" placeholder="Search notes, Surahs, or tags..." value="${this.escapeHtml(this.searchQuery)}">
            </div>
            <button type="button" class="notebook-add-btn" id="notebook-add-open-btn">
              <span>+ New Note</span>
            </button>
          </div>

          <!-- Note Quick Creation Drawer (Hidden by default) -->
          <div class="notebook-creator-drawer" id="notebook-creator-drawer" style="display: none;">
            <div class="creator-header">
              <span>✍ New Reflection &amp; Study Note</span>
              <button type="button" class="creator-close-btn" id="notebook-creator-close" aria-label="Close note drawer">✕</button>
            </div>
            <div class="creator-body">
              <div class="creator-row">
                <input type="number" id="note-surah-input" placeholder="Surah #" min="1" max="114" style="width: 100px;">
                <input type="number" id="note-ayah-input" placeholder="Ayah #" min="1" max="286" style="width: 100px;">
                <select id="note-folder-select" class="audio-reciter-select">
                  ${this.folders.map(f => `<option value="${f.id}">${f.icon} ${f.name}</option>`).join('')}
                </select>
                <input type="text" id="note-tags-input" placeholder="Tags (e.g. #patience, #dua, #tafsir)" style="flex: 1;">
              </div>
              <textarea id="note-text-input" class="creator-textarea" placeholder="Write your personal reflection, linguistic note, or Tafsir insight for this Ayah..."></textarea>
              <div id="notebook-form-error" class="notebook-form-error" style="display: none;" role="alert"></div>
              <button type="button" class="notebook-save-btn" id="notebook-save-btn">Save Study Note</button>
            </div>
          </div>

          <!-- Notes Stream -->
          <div class="notebook-notes-list">
            ${filteredNotes.length === 0 ? `
              <div class="notebook-empty-state">
                <div style="font-size: 2.2rem; margin-bottom: 8px;">📝</div>
                <div class="empty-state-title">No study notes saved yet</div>
                <p class="empty-state-subtitle">Use "+ New Note" above or open any verse's action menu to attach a reflection note.</p>
              </div>
            ` : filteredNotes.map(n => {
              const fObj = this.folders.find(f => f.id === n.folderId) || this.folders[0];
              const datePretty = new Date(n.createdAt).toLocaleDateString('en-GB');
              return `
                <article class="notebook-card" id="note-card-${n.id}">
                  <div class="notebook-card-header">
                    <div class="notebook-meta-left">
                      <span class="search-ayah-coord-badge">[Surah ${n.surahId}:${n.ayahNum}]</span>
                      <span class="notebook-folder-badge" style="border-color: ${fObj.color}; color: ${fObj.color};">
                        ${fObj.icon} ${fObj.name}
                      </span>
                      <span style="font-size: 0.78rem; color: #64748b;">${datePretty}</span>
                    </div>
                    <div class="notebook-meta-right">
                      <button class="search-micro-action analyzer-btn" onclick="window.CorpusEngine && window.CorpusEngine.jumpToAyah(${n.surahId}, ${n.ayahNum})">
                        <span>🔍 Analyzer ↗</span>
                      </button>
                      <button class="search-micro-action note-del-btn" data-nid="${n.id}" title="Delete Note" style="color: #fca5a5;">
                        <span>🗑</span>
                      </button>
                    </div>
                  </div>
                  <div class="notebook-card-body">
                    ${this.escapeHtml(n.text).replace(/\n/g, '<br>')}
                  </div>
                  ${n.tags && n.tags.length > 0 ? `
                    <div class="notebook-tags-wrap">
                      ${n.tags.map(t => `<span class="note-tag-chip">${this.escapeHtml(t)}</span>`).join('')}
                    </div>
                  ` : ''}
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      // Bind interactions
      this.bindVaultControls(container);
      // Folder switching
      container.querySelectorAll('.notebook-folders-ribbon button').forEach(btn => {
        btn.addEventListener('click', () => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          this.activeFolderId = btn.dataset.fid;
          this.render();
        });
      });

      // Search input
      const searchEl = document.getElementById('notebook-search-input');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          this.searchQuery = e.target.value.trim().toLowerCase();
          this.render();
        });
      }

      // Drawer toggle
      const addOpenBtn = document.getElementById('notebook-add-open-btn');
      const drawer = document.getElementById('notebook-creator-drawer');
      const drawerClose = document.getElementById('notebook-creator-close');
      const saveBtn = document.getElementById('notebook-save-btn');

      if (addOpenBtn && drawer) {
        addOpenBtn.addEventListener('click', () => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
        });
      }

      if (drawerClose && drawer) {
        drawerClose.addEventListener('click', () => {
          drawer.style.display = 'none';
        });
      }

      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          const sVal = document.getElementById('note-surah-input').value;
          const aVal = document.getElementById('note-ayah-input').value;
          const fVal = document.getElementById('note-folder-select').value;
          const tVal = document.getElementById('note-tags-input').value;
          const textVal = document.getElementById('note-text-input').value;
          const errEl = document.getElementById('notebook-form-error');

          if (!sVal || !aVal || !textVal.trim()) {
            if (errEl) {
              errEl.textContent = 'Please enter a Surah number, Ayah number, and study note text.';
              errEl.style.display = 'block';
            }
            return;
          }
          if (errEl) errEl.style.display = 'none';

          if (window.AudioSFX) window.AudioSFX.playClick();
          this.addNote(sVal, aVal, textVal, tVal, fVal);
          if (window.AppToast) window.AppToast.show('Study note saved.');
        });
      }

      // Non-blocking inline two-tap Delete confirm (never native confirm())
      container.querySelectorAll('.note-del-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const nid = btn.dataset.nid;
          if (btn.dataset.armed !== 'true') {
            btn.dataset.armed = 'true';
            btn._origText = btn.textContent;
            btn.textContent = 'Confirm Delete?';
            btn.classList.add('armed-delete');
            setTimeout(() => {
              if (btn && btn.isConnected && btn.dataset.armed === 'true') {
                btn.dataset.armed = 'false';
                btn.textContent = btn._origText || '🗑 Delete';
                btn.classList.remove('armed-delete');
              }
            }, 3500);
            return;
          }
          if (window.AudioSFX) window.AudioSFX.playClick();
          this.deleteNote(nid);
          if (window.AppToast) window.AppToast.show('Note deleted.');
        });
      });

      // Export button
      const exportBtn = document.getElementById('notebook-export-btn');
      if (exportBtn) {
        exportBtn.addEventListener('click', () => {
          if (window.AudioSFX) window.AudioSFX.playTab();
          this.exportMarkdownDossier();
        });
      }
    },

    // ------------------------------------------------------------------
    // Unified Study & Bookmarks Vault (v5.0): saved verses/duas/commands/manners + JSON backup
    // ------------------------------------------------------------------
    VAULT_KINDS: [
      { id: 'notes', label: '\ud83d\udcdd Study Notes' },
      { id: 'ayahs', label: '\u2b50 Saved Verses', storage: 'quran_ayahs_starred' },
      { id: 'duas', label: '\ud83e\udd32 Saved Duas', storage: 'quran_duas_starred' },
      { id: 'commands', label: '\ud83d\udcdc Saved Commands', storage: 'quran_commands_starred' },
      { id: 'manners', label: '\ud83c\udf3f Saved Manners', storage: 'quran_manners_starred' }
    ],

    getStarKeys(kind) {
      const def = this.VAULT_KINDS.find(k => k.id === kind);
      if (!def || !def.storage) return [];
      try {
        const raw = JSON.parse(localStorage.getItem(def.storage) || '[]');
        return Array.isArray(raw) ? raw : [];
      } catch (e) {
        return [];
      }
    },

    buildVaultSwitcherHtml() {
      const tabs = this.VAULT_KINDS.map(k => {
        const count = k.id === 'notes' ? this.notes.length : this.getStarKeys(k.id).length;
        return `<button type="button" class="module-tab-btn vault-tab-btn ${this.activeVault === k.id ? 'active' : ''}" data-vault="${k.id}">
          <span>${k.label}</span><span class="module-tab-badge">${count}</span>
        </button>`;
      }).join('');
      return `
        <div class="vault-switcher" id="vault-switcher">
          <div class="vault-tabs" role="tablist" aria-label="Study Vault Sections">${tabs}</div>
          <div class="vault-backup-tools">
            <button type="button" class="vault-tool-btn" id="vault-backup-btn" title="Download all notes, bookmarks and preferences as a JSON backup">\ud83d\udcbe Backup JSON</button>
            <button type="button" class="vault-tool-btn" id="vault-restore-btn" title="Restore notes and bookmarks from a JSON backup">\ud83d\udcc2 Restore JSON</button>
            <input type="file" id="vault-restore-input" accept="application/json,.json" aria-label="Restore Study Vault backup file" style="display:none;">
          </div>
        </div>`;
    },

    bindVaultControls(container) {
      container.querySelectorAll('.vault-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (window.AudioSFX) window.AudioSFX.playClick();
          this.activeVault = btn.dataset.vault || 'notes';
          this.render();
        });
      });
      const backupBtn = container.querySelector('#vault-backup-btn');
      const restoreBtn = container.querySelector('#vault-restore-btn');
      const restoreInput = container.querySelector('#vault-restore-input');
      if (backupBtn) backupBtn.addEventListener('click', () => this.exportBackupJson());
      if (restoreBtn && restoreInput) restoreBtn.addEventListener('click', () => restoreInput.click());
      if (restoreInput) {
        restoreInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) this.importBackupJson(file);
          e.target.value = '';
        });
      }
    },

    buildBackupPayload() {
      const readLs = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
      const readJson = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? fb : v; } catch (e) { return fb; } };
      const prefs = {};
      ['quran_theme', 'quran_translation_mode', 'quran_urdu_font_preference', 'quran_font_scale',
       'quran_audio_reciter', 'quran_audio_repeat', 'quran_audio_speed', 'quran_audio_autoscroll', 'quran_sfx_muted'
      ].forEach(k => { const v = readLs(k); if (v !== null) prefs[k] = v; });
      return {
        app: 'quran-deep-analyzer',
        schema: 2,
        exportedAt: new Date().toISOString(),
        notes: this.notes,
        folders: this.folders,
        starred: {
          ayahs: this.getStarKeys('ayahs'),
          duas: this.getStarKeys('duas'),
          commands: this.getStarKeys('commands'),
          manners: this.getStarKeys('manners')
        },
        lastRead: readJson('quran_last_read', null),
        prefs
      };
    },

    exportBackupJson() {
      const payload = this.buildBackupPayload();
      const json = JSON.stringify(payload, null, 2);
      if (typeof document !== 'undefined') {
        const d = new Date();
        const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Quran_Study_Vault_Backup_${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        if (window.AppToast) window.AppToast.show(`Backup saved: ${payload.notes.length} notes, ${payload.starred.ayahs.length} verses, ${payload.starred.duas.length + payload.starred.commands.length + payload.starred.manners.length} guide bookmarks.`, 'success');
      }
      return json;
    },

    applyBackupPayload(data) {
      if (!data || typeof data !== 'object' || data.app !== 'quran-deep-analyzer') {
        throw new Error('Not a Quran Deep Analyzer backup file.');
      }
      const summary = { notes: 0, bookmarks: 0 };

      // Merge folders & notes by id (never destroys existing data)
      if (Array.isArray(data.folders)) {
        data.folders.forEach(f => {
          if (f && typeof f.id === 'string' && !this.folders.some(x => x.id === f.id)) {
            this.folders.push({ id: f.id, name: String(f.name || 'Folder'), icon: String(f.icon || '\ud83d\udcc1'), color: String(f.color || '#fbbf24') });
          }
        });
      }
      if (Array.isArray(data.notes)) {
        data.notes.forEach(n => {
          if (n && typeof n.id === 'string' && typeof n.text === 'string' && !this.notes.some(x => x.id === n.id)) {
            this.notes.push({
              id: n.id,
              surahId: parseInt(n.surahId, 10) || 1,
              ayahNum: parseInt(n.ayahNum, 10) || 1,
              text: n.text,
              tags: Array.isArray(n.tags) ? n.tags.map(String) : [],
              folderId: n.folderId || 'reflection',
              createdAt: n.createdAt || new Date().toISOString(),
              updatedAt: n.updatedAt || new Date().toISOString()
            });
            summary.notes++;
          }
        });
        this.notes.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      }
      this.saveToStorage();

      // Union starred collections
      const starMap = { ayahs: 'quran_ayahs_starred', duas: 'quran_duas_starred', commands: 'quran_commands_starred', manners: 'quran_manners_starred' };
      if (data.starred && typeof data.starred === 'object') {
        Object.keys(starMap).forEach(kind => {
          const incoming = Array.isArray(data.starred[kind]) ? data.starred[kind] : [];
          if (!incoming.length) return;
          const current = this.getStarKeys(kind);
          const seen = new Set(current.map(String));
          incoming.forEach(k => {
            if ((typeof k === 'string' || typeof k === 'number') && !seen.has(String(k))) {
              seen.add(String(k));
              current.push(k);
              summary.bookmarks++;
            }
          });
          try { localStorage.setItem(starMap[kind], JSON.stringify(current)); } catch (e) {}
        });
      }

      // Whitelisted preferences & reading position
      const allowedPrefs = ['quran_theme', 'quran_translation_mode', 'quran_urdu_font_preference', 'quran_font_scale',
        'quran_audio_reciter', 'quran_audio_repeat', 'quran_audio_speed', 'quran_audio_autoscroll', 'quran_sfx_muted'];
      if (data.prefs && typeof data.prefs === 'object') {
        allowedPrefs.forEach(k => {
          if (typeof data.prefs[k] === 'string') {
            try { localStorage.setItem(k, data.prefs[k]); } catch (e) {}
          }
        });
      }
      if (data.lastRead && Number(data.lastRead.surah) >= 1 && Number(data.lastRead.surah) <= 114) {
        try { localStorage.setItem('quran_last_read', JSON.stringify({ surah: Number(data.lastRead.surah), ayah: Number(data.lastRead.ayah) || 1 })); } catch (e) {}
      }
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('quran:bookmarks-changed', { detail: { kind: 'restore' } }));
      }
      if (window.ThemeEngine && data.prefs && data.prefs.quran_theme) window.ThemeEngine.applyTheme(data.prefs.quran_theme);
      if (window.DisplaySettings && typeof window.DisplaySettings.applyAll === 'function') window.DisplaySettings.applyAll(true);
      return summary;
    },

    importBackupJson(file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || ''));
          const summary = this.applyBackupPayload(data);
          this.render();
          if (window.AppToast) window.AppToast.show(`Restore complete: ${summary.notes} new notes, ${summary.bookmarks} new bookmarks merged.`, 'success');
        } catch (err) {
          if (window.AppToast) window.AppToast.show(`Restore failed: ${err.message || 'invalid JSON'}`, 'error');
        }
      };
      reader.onerror = () => { if (window.AppToast) window.AppToast.show('Could not read backup file.', 'error'); };
      reader.readAsText(file);
    },

    async resolveSavedEntry(kind, key) {
      const parseCoord = (c) => {
        const m = String(c || '').match(/(\d{1,3})\s*:\s*(\d{1,3})/);
        return m ? { surah: parseInt(m[1], 10), ayah: parseInt(m[2], 10) } : { surah: 1, ayah: 1 };
      };
      if (kind === 'ayahs') {
        const c = parseCoord(key);
        let arabic = '', translation = '', name = `Surah ${c.surah}`;
        try {
          const res = window.CorpusEngine && await window.CorpusEngine.getAyahData(c.surah, c.ayah);
          if (res && res.ayah) {
            arabic = res.ayah.arabic || '';
            translation = res.ayah.translation_english || res.ayah.translation_urdu_kanzul_iman || '';
          }
          if (res && res.surah) name = res.surah.name_roman || name;
        } catch (e) {}
        return { coordLabel: `${name} ${c.surah}:${c.ayah}`, title: '', arabic, translation, surah: c.surah, ayah: c.ayah, tab: 'ayahs' };
      }
      if (kind === 'duas') {
        const list = (window.QURAN_DUAS_DATA && window.QURAN_DUAS_DATA.duas) || [];
        const d = list.find(x => String(x.serial) === String(key));
        if (!d) return null;
        return { coordLabel: `${d.surah_name_roman || ''} ${d.ayah_coordinate || ''}`.trim(), title: d.title_en || d.category_en || '', arabic: d.arabic || '', translation: d.english || '', surah: d.surah_id, ayah: d.ayah_start, tab: 'duas' };
      }
      if (kind === 'commands') {
        const list = (window.QURAN_COMMANDS_DATA && window.QURAN_COMMANDS_DATA.items) || [];
        const it = list.find(x => String(x.serial) === String(key));
        if (!it) return null;
        return { coordLabel: `${it.surah_name_roman || ''} ${it.chapter_coordinate || (it.surah_id + ':' + it.ayah_num)}`.trim(), title: it.title_en || '', arabic: it.arabic || '', translation: it.translation_english || '', surah: it.surah_id, ayah: it.ayah_num, tab: 'commands' };
      }
      if (kind === 'manners') {
        const mods = (window.QURAN_MANNERS_DATA && window.QURAN_MANNERS_DATA.modules) || [];
        let found = null;
        mods.forEach(m => (m.items || []).forEach(it => { if (String(it.serial) === String(key) || String(it.global_serial) === String(key)) found = it; }));
        if (!found) return null;
        const c = parseCoord(found.ayah_coordinate || `${found.surah_id}:${found.ayah_num}`);
        return { coordLabel: found.ayah_coordinate || `${c.surah}:${c.ayah}`, title: found.title_en || found.title_ur || '', arabic: found.arabic || '', translation: found.translation_english || found.urdu_kanzul_iman || '', surah: c.surah, ayah: c.ayah, tab: 'manners' };
      }
      return null;
    },

    async hydrateSavedList(kind, keys) {
      const listEl = document.getElementById('vault-saved-list');
      if (!listEl) return;
      const token = (this._vaultToken = (this._vaultToken || 0) + 1);
      if (kind !== 'ayahs' && window.QuranBundleLoader && typeof window.QuranBundleLoader.ensureForTab === 'function') {
        try { await window.QuranBundleLoader.ensureForTab(kind); } catch (e) {}
      }
      let html = '';
      for (const key of keys) {
        if (token !== this._vaultToken) return;
        const entry = await this.resolveSavedEntry(kind, key);
        if (!entry) continue;
        const esc = (s) => this.escapeHtml(s);
        html += `
          <article class="notebook-card vault-saved-card" data-kind="${kind}" data-key="${esc(key)}">
            <div class="notebook-card-header">
              <div class="notebook-meta-left">
                <span class="search-ayah-coord-badge">${esc(entry.coordLabel)}</span>
                ${entry.title ? `<span class="vault-saved-title">${esc(entry.title)}</span>` : ''}
              </div>
              <div class="notebook-meta-right">
                <button type="button" class="search-micro-action vault-read-btn" data-surah="${entry.surah}" data-ayah="${entry.ayah}">\ud83d\udd0d Read in Quran \u2197</button>
                <button type="button" class="search-micro-action vault-play-btn" data-surah="${entry.surah}" data-ayah="${entry.ayah}" aria-label="Recite verse">\u25b6 Recite</button>
                <button type="button" class="search-micro-action vault-remove-btn" data-kind="${kind}" data-key="${esc(key)}" aria-label="Remove bookmark">\u2605 Remove</button>
              </div>
            </div>
            ${entry.arabic ? `<div class="vault-saved-arabic" dir="rtl">${esc(entry.arabic)}</div>` : ''}
            ${entry.translation ? `<div class="notebook-card-body">${esc(entry.translation)}</div>` : ''}
          </article>`;
      }
      if (token !== this._vaultToken) return;
      listEl.innerHTML = html || `<div class="notebook-empty-state"><div class="empty-state-title">Nothing could be loaded for these bookmarks.</div></div>`;
    },

    renderSavedView(container) {
      const kind = this.activeVault;
      const keys = this.getStarKeys(kind);
      const emptyMsg = {
        ayahs: 'Tap the \u2606 icon on any verse in the Reader to save it here.',
        duas: 'Tap \u2606 on any Dua card to save it here.',
        commands: 'Tap \u2606 on any Divine Command card to save it here.',
        manners: 'Tap \u2606 on any Quranic Manner card to save it here.'
      }[kind] || 'No saved items yet.';
      container.innerHTML = `
        <div class="notebook-studio-container">
          ${this.buildVaultSwitcherHtml()}
          <div class="notebook-notes-list" id="vault-saved-list">
            ${keys.length ? '<div class="notebook-empty-state"><div class="empty-state-subtitle">Loading saved items...</div></div>' : `
              <div class="notebook-empty-state">
                <div style="font-size: 2.2rem; margin-bottom: 8px;">\u2b50</div>
                <div class="empty-state-title">No saved items yet</div>
                <p class="empty-state-subtitle">${emptyMsg}</p>
              </div>`}
          </div>
        </div>`;
      this.bindVaultControls(container);
      const listEl = container.querySelector('#vault-saved-list');
      if (listEl) {
        listEl.addEventListener('click', (e) => {
          const readBtn = e.target.closest('.vault-read-btn');
          const playBtn = e.target.closest('.vault-play-btn');
          const rmBtn = e.target.closest('.vault-remove-btn');
          if (readBtn) {
            if (window.AudioSFX) window.AudioSFX.playTab();
            if (window.CorpusEngine) window.CorpusEngine.jumpToAyah(parseInt(readBtn.dataset.surah, 10), parseInt(readBtn.dataset.ayah, 10));
          } else if (playBtn) {
            if (window.AudioSFX) window.AudioSFX.playClick();
            if (window.AudioTartilCompanion) window.AudioTartilCompanion.play(parseInt(playBtn.dataset.surah, 10), parseInt(playBtn.dataset.ayah, 10));
          } else if (rmBtn) {
            if (window.AudioSFX) window.AudioSFX.playClick();
            this.removeSaved(rmBtn.dataset.kind, rmBtn.dataset.key);
          }
        });
      }
      if (keys.length) this.hydrateSavedList(kind, keys);
    },

    removeSaved(kind, key) {
      const def = this.VAULT_KINDS.find(k => k.id === kind);
      if (!def || !def.storage) return;
      const next = this.getStarKeys(kind).filter(k => String(k) !== String(key));
      try { localStorage.setItem(def.storage, JSON.stringify(next)); } catch (e) {}
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('quran:bookmarks-changed', { detail: { kind, key, starred: false } }));
      }
      this.render();
      if (window.AppToast) window.AppToast.show('Bookmark removed.');
    },

    escapeHtml(str) {
      if (!str && str !== 0) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
  };

  global.NotebookEngine = NotebookEngine;

})(typeof window !== 'undefined' ? window : this);
