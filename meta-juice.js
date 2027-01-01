// =========================================================
// Just Click Continue. — Meta Juice Engine
// Hardcore Speedrun Mode, Split Timer, Achievements,
// Dynamic Cursed Themes & Shareable Rage Report
// =========================================================
window.MetaJuice = (function () {
  const STORAGE_KEY = 'jcc_meta_v1';
  const $ = (id) => document.getElementById(id);

  const ACHIEVEMENTS = [
    { id: 'first_blood', icon: '🩸', name: 'First Victim', desc: 'Make your very first User Error.' },
    { id: 'muted_coward', icon: '🔇', name: 'Muted Coward', desc: 'Mute Milo after he boosted the volume.' },
    { id: 'hint_beggar', icon: '📖', name: 'Swallowed Your Pride', desc: 'Ask Milo for a hint.' },
    { id: 'error_lord', icon: '💀', name: 'Click Victim', desc: 'Reach 25 User Errors in one run.' },
    { id: 'halfway', icon: '🔥', name: 'Halfway to Madness', desc: 'Reach Stage 25.' },
    { id: 'nightmare_enter', icon: '👁️', name: 'Into the Nightmare', desc: 'Reach Stage 40 (Nightmare Mode).' },
    { id: 'boss_slayer', icon: '⚔️', name: "Milo's Nemesis", desc: 'Defeat the Stage 49 Omega Boss.' },
    { id: 'clicked_restart', icon: '🤡', name: 'Actual Masochist', desc: 'Click "Restart from Stage 1" on the BSOD.' },
    { id: 'survivor', icon: '🏆', name: '50-Stage Survivor', desc: 'Complete all 50 stages of EasyOnboard™.' },
    { id: 'hardcore_champ', icon: '👑', name: 'Hardcore Legend', desc: 'Win in Hardcore Mode (no level skips!).' }
  ];

  let store = {
    unlocked: {},
    bestTimeMs: null,
    bestErrors: null,
    hardcoreWins: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      store = { ...store, ...saved, unlocked: saved.unlocked || {} };
    }
  } catch (_) {}

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (_) {}
  }

  let hardcore = false;
  let stageStartTs = Date.now();
  let toastTimer = null;

  function unlock(id) {
    if (store.unlocked[id]) return;
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) return;
    store.unlocked[id] = Date.now();
    saveStore();
    updateBadgeCount();
    showToast(ach);
    if (window.GameAPI && window.GameAPI.AudioFX) {
      window.GameAPI.AudioFX.ding();
    }
  }

  function showToast(ach) {
    const el = $('ach-toast');
    if (!el) return;
    el.innerHTML = `<span style="font-size:22px;">${ach.icon}</span><div><div style="font-size:10px; text-transform:uppercase; letter-spacing:0.06em; opacity:0.8;">Achievement Unlocked</div><div style="font-weight:800; font-size:13.5px;">${ach.name}</div></div>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function updateBadgeCount() {
    const btn = $('badges-btn');
    if (!btn) return;
    const count = Object.keys(store.unlocked).length;
    btn.textContent = `🏆 Badges: ${count}/${ACHIEVEMENTS.length}`;
  }

  function openBadgesModal() {
    const modal = $('badges-modal');
    const list = $('badges-list');
    if (!modal || !list) return;
    list.innerHTML = ACHIEVEMENTS.map(a => {
      const got = Boolean(store.unlocked[a.id]);
      return `
        <div class="badge-item ${got ? 'unlocked' : ''}">
          <div class="badge-icon">${got ? a.icon : '🔒'}</div>
          <div>
            <div class="badge-title">${a.name}</div>
            <div class="badge-desc">${a.desc}</div>
          </div>
        </div>
      `;
    }).join('');
    modal.classList.add('open');
  }

  function applyThemeForStage(stageIdx, totalPlayable) {
    const b = document.body;
    b.classList.remove('theme-tense', 'theme-unhinged', 'theme-nightmare', 'theme-boss');
    if (stageIdx >= totalPlayable) return; // Victory returns to clean celebratory look
    if (stageIdx >= 48) b.classList.add('theme-boss');
    else if (stageIdx >= 39) b.classList.add('theme-nightmare');
    else if (stageIdx >= 29) b.classList.add('theme-unhinged');
    else if (stageIdx >= 14) b.classList.add('theme-tense');
  }

  function onStageEnter(stageIdx, totalPlayable) {
    stageStartTs = Date.now();
    applyThemeForStage(stageIdx, totalPlayable);
    if (stageIdx >= 24) unlock('halfway');
    if (stageIdx >= 39) unlock('nightmare_enter');
    if (stageIdx >= 49) unlock('boss_slayer');
  }

  function onError(totalErrors) {
    if (totalErrors >= 1) unlock('first_blood');
    if (totalErrors >= 25) unlock('error_lord');
  }

  function onMute() { unlock('muted_coward'); }
  function onHint() { unlock('hint_beggar'); }
  function onBsodRestartClick() { unlock('clicked_restart'); }

  function onVictory(elapsedMs, errors, iq, rank, formatTime) {
    unlock('survivor');
    if (hardcore) {
      unlock('hardcore_champ');
      store.hardcoreWins = (store.hardcoreWins || 0) + 1;
    }

    let newRecord = false;
    if (store.bestTimeMs === null || elapsedMs < store.bestTimeMs) {
      store.bestTimeMs = elapsedMs;
      newRecord = true;
    }
    if (store.bestErrors === null || errors < store.bestErrors) {
      store.bestErrors = errors;
    }
    saveStore();

    // Inject Personal Best + Copy Rage Report button into Victory Screen
    const root = $('stage-root');
    if (!root) return;
    const pbHtml = document.createElement('div');
    pbHtml.className = 'pb-banner';
    pbHtml.innerHTML = `
      <span>🏅 Personal Best: <strong>${formatTime(store.bestTimeMs)}</strong> • Fewest Errors: <strong>${store.bestErrors}</strong> ${newRecord ? '✨ NEW PB!' : ''}</span>
      <button class="btn btn-secondary" id="copy-report-btn" style="padding:7px 14px; font-size:12.5px;">📋 Copy Rage Report</button>
    `;
    const grid = root.querySelector('.report-grid');
    if (grid) grid.after(pbHtml);

    const copyBtn = $('copy-report-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const modeTag = hardcore ? '💀 HARDCORE MODE' : 'Standard Mode';
        const badgeCount = Object.keys(store.unlocked).length;
        const text = [
          `🏆 I survived JUST CLICK CONTINUE. (50 Levels)!`,
          `Mode: ${modeTag}`,
          `⏱️ Time: ${formatTime(elapsedMs)} | ❌ User Errors: ${errors}`,
          `🧠 Final Est. IQ: ${iq} | 🎖️ Rank: ${rank}`,
          `🏅 Badges: ${badgeCount}/${ACHIEVEMENTS.length}`
        ].join('\n');
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = '✅ Copied!';
          setTimeout(() => { copyBtn.textContent = '📋 Copy Rage Report'; }, 2000);
        }).catch(() => {
          copyBtn.textContent = 'Copy failed';
        });
      });
    }
  }

  function setHardcore(enabled, resetCallback) {
    hardcore = enabled;
    const hcBtn = $('hardcore-btn');
    const lvSel = $('level-select');
    const jumpLink = $('jump-new-btn');
    if (hcBtn) {
      hcBtn.textContent = hardcore ? '💀 Hardcore: ON' : '💀 Hardcore: OFF';
      hcBtn.classList.toggle('hc-active', hardcore);
    }
    if (lvSel) lvSel.style.display = hardcore ? 'none' : 'inline-block';
    if (jumpLink) jumpLink.style.display = hardcore ? 'none' : 'inline';
    if (hardcore && resetCallback) {
      resetCallback();
    }
  }

  function init(resetCallback) {
    updateBadgeCount();

    // Live split timer
    setInterval(() => {
      const el = $('hud-split');
      if (el) {
        const sec = ((Date.now() - stageStartTs) / 1000).toFixed(1);
        el.textContent = sec + 's';
      }
    }, 100);

    const hcBtn = $('hardcore-btn');
    if (hcBtn) {
      hcBtn.addEventListener('click', () => {
        setHardcore(!hardcore, resetCallback);
      });
    }

    const badgesBtn = $('badges-btn');
    if (badgesBtn) badgesBtn.addEventListener('click', openBadgesModal);

    const closeBtn = $('badges-close');
    if (closeBtn) closeBtn.addEventListener('click', () => $('badges-modal').classList.remove('open'));

    const modal = $('badges-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }
  }

  return {
    init,
    onStageEnter,
    onError,
    onMute,
    onHint,
    onBsodRestartClick,
    onVictory,
    isHardcore: () => hardcore
  };
})();
