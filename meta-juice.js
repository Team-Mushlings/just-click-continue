// =========================================================
// Just Click Continue. — Meta Juice Engine v2
// Left-Side Speedrun Leaderboard, Username System,
// 24 Unlockable Badges, Hardcore Mode & Dynamic Themes
// =========================================================
window.MetaJuice = (function () {
  const STORAGE_KEY = 'jcc_meta_v2';
  const OLD_KEY = 'jcc_meta_v1';
  const $ = (id) => document.getElementById(id);

  const ACHIEVEMENTS = [
    { id: 'first_blood', icon: '🩸', name: 'First Victim', desc: 'Make your very first User Error.' },
    { id: 'named_victim', icon: '🪪', name: 'Official Employee', desc: 'Set your custom username.' },
    { id: 'title_hacker', icon: '🕵️', name: 'Outside the Box', desc: 'Beat Stage 1 by clicking "Continue" in the title.' },
    { id: 'muted_coward', icon: '🔇', name: 'Muted Coward', desc: 'Mute Milo after he boosts the volume.' },
    { id: 'hint_beggar', icon: '📖', name: 'Swallowed Your Pride', desc: 'Ask Milo for a hint.' },
    { id: 'psychic_math', icon: '🔮', name: 'Mind Reader', desc: 'Predict "5" on Stage 14 before Milo gaslights you.' },
    { id: 'error_lord', icon: '💀', name: 'Click Victim', desc: 'Reach 25 User Errors in one run.' },
    { id: 'rage_legend', icon: '🌋', name: 'Keyboard Destroyer', desc: 'Reach 50 User Errors in one run.' },
    { id: 'social_chaos', icon: '👥', name: 'Party Animal', desc: 'Open Multiplayer to drag a friend into the chaos.' },
    { id: 'halfway', icon: '🔥', name: 'Halfway to Madness', desc: 'Reach Stage 25.' },
    { id: 'precision_pro', icon: '🎯', name: 'Precision Addict', desc: 'Reach Stage 30 (Precision Tier).' },
    { id: 'unhinged_soul', icon: '🤪', name: 'Officially Unhinged', desc: 'Reach Stage 35 (Unhinged Tier).' },
    { id: 'nightmare_enter', icon: '👁️', name: 'Into the Nightmare', desc: 'Reach Stage 40 (Nightmare Mode).' },
    { id: 'omega_chaos', icon: '⚡', name: 'Chaos Walker', desc: 'Reach Stage 45 (Omega Chaos).' },
    { id: 'boss_slayer', icon: '⚔️', name: "Milo's Nemesis", desc: 'Defeat the Stage 49 Omega Boss.' },
    { id: 'clicked_restart', icon: '🤡', name: 'Actual Masochist', desc: 'Click "Restart from Stage 1" on the BSOD.' },
    { id: 'survivor', icon: '🏆', name: '50-Stage Survivor', desc: 'Complete all 50 stages of EasyOnboard™.' },
    { id: 'no_hints', icon: '🧠', name: 'Zero Hints Given', desc: 'Complete all 50 stages without using any hint.' },
    { id: 'clean_hands', icon: '✨', name: 'Suspiciously Calm', desc: 'Finish with 10 or fewer User Errors.' },
    { id: 'speed_demon', icon: '⏱️', name: 'Sub-10 Speedrunner', desc: 'Finish all 50 stages in under 10 minutes.' },
    { id: 'hardcore_champ', icon: '👑', name: 'Hardcore Legend', desc: 'Win Hardcore Mode (10 lives, no level skips!).' },
    { id: 'beat_bot', icon: '⚡', name: 'Sub-5 Legend', desc: 'Finish a legit 50-stage run in under 5 minutes.' },
    { id: 'keyboard_wizard', icon: '⌨️', name: 'Warm-Up Cleared', desc: 'Reach Stage 10 without using a hint.' },
    { id: 'replay_victim', icon: '🔁', name: 'Glutton for Pain', desc: 'Click "Play Again" after beating the game.' }
  ];

  let store = {
    username: 'Guest_' + Math.floor(100 + Math.random() * 900),
    hasCustomName: false,
    unlocked: {},
    bestTimeMs: null,
    bestErrors: null,
    hardcoreWins: 0,
    runs: [] // [{ name, timeMs, errors, hardcore, ts }]
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      store = {
        ...store,
        ...saved,
        unlocked: saved.unlocked || {},
        runs: Array.isArray(saved.runs) ? saved.runs : []
      };
    }
  } catch (_) {}

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (_) {}
  }

  let hardcore = false;
  let lives = 10;
  const MAX_LIVES = 10;
  let stageStartTs = Date.now();
  let toastTimer = null;
  let hintsThisRun = 0;
  let warpedThisRun = false;
  let lbTab = 'all'; // 'all' | 'hardcore'
  let resetFn = null;

  function fmtTime(ms) {
    if (ms == null) return '--:--';
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const tenths = Math.floor((ms % 1000) / 100);
    return `${m}:${String(s).padStart(2, '0')}.${tenths}`;
  }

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
    el.innerHTML = `<span style="font-size:22px;">${ach.icon}</span><div><div style="font-size:10px; text-transform:uppercase; letter-spacing:0.06em; opacity:0.8;">Badge Unlocked (${Object.keys(store.unlocked).length}/${ACHIEVEMENTS.length})</div><div style="font-weight:800; font-size:13.5px;">${ach.name}</div></div>`;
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

  function syncUsernameUI() {
    const label = $('sb-username');
    if (label) label.textContent = store.username;
    const onName = $('on-name');
    if (onName && (!onName.value || onName.value === 'Player' || onName.dataset.synced)) {
      onName.value = store.username;
      onName.dataset.synced = '1';
    }
    const sp1 = $('sp-n1');
    if (sp1 && (!sp1.value || sp1.value === 'Player 1' || sp1.dataset.synced)) {
      sp1.value = store.username;
      sp1.dataset.synced = '1';
    }
  }

  function setUsername(raw) {
    const clean = (raw || '').trim().replace(/[<>]/g, '').slice(0, 18);
    if (!clean) return false;
    store.username = clean;
    store.hasCustomName = true;
    saveStore();
    syncUsernameUI();
    renderLeaderboard();
    unlock('named_victim');
    if (window.GameAPI) {
      window.GameAPI.setMilo(`Welcome, ${clean}! Added to your permanent HR record.`, '🪪');
    }
    return true;
  }

  function renderLeaderboard() {
    const listEl = $('lb-list');
    if (!listEl) return;

    let combined = store.runs.map(r => ({ ...r }));
    if (lbTab === 'hardcore') {
      combined = combined.filter(r => r.hardcore);
    }
    combined.sort((a, b) => a.timeMs - b.timeMs);
    const top = combined.slice(0, 10);

    const medals = ['🥇', '🥈', '🥉'];
    listEl.innerHTML = top.map((r, i) => `
      <div class="lb-row ${r.name === store.username ? 'me' : ''}">
        <span class="lb-rank">${medals[i] || (i + 1)}</span>
        <div class="lb-info">
          <div class="lb-name">
            ${r.name}
            ${r.hardcore ? '<span class="lb-tag hc">HC</span>' : ''}
          </div>
          <div class="lb-sub">${r.errors} err</div>
        </div>
        <div class="lb-time">${fmtTime(r.timeMs)}</div>
      </div>
    `).join('') || '<div style="font-size:12px; color:var(--muted); text-align:center; padding:14px 8px; line-height:1.4;">No runs yet!<br/>Beat all 50 stages (no skips) to claim #1.</div>';
  }

  function openBadgesModal() {
    const modal = $('badges-modal');
    const list = $('badges-list');
    if (!modal || !list) return;
    const count = Object.keys(store.unlocked).length;
    const titleEl = $('badges-modal-title');
    if (titleEl) titleEl.textContent = `🏆 Achievements & Badges (${count}/${ACHIEVEMENTS.length})`;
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
    if (stageIdx >= totalPlayable) return;
    if (stageIdx >= 48) b.classList.add('theme-boss');
    else if (stageIdx >= 39) b.classList.add('theme-nightmare');
    else if (stageIdx >= 29) b.classList.add('theme-unhinged');
    else if (stageIdx >= 14) b.classList.add('theme-tense');
  }

  function onStageEnter(stageIdx, totalPlayable) {
    stageStartTs = Date.now();
    applyThemeForStage(stageIdx, totalPlayable);
    if (stageIdx >= 9 && hintsThisRun === 0) unlock('keyboard_wizard');
    if (stageIdx >= 24) unlock('halfway');
    if (stageIdx >= 29) unlock('precision_pro');
    if (stageIdx >= 34) unlock('unhinged_soul');
    if (stageIdx >= 39) unlock('nightmare_enter');
    if (stageIdx >= 44) unlock('omega_chaos');
    if (stageIdx >= 49) unlock('boss_slayer');
  }

  function renderHearts() {
    const bar = $('hc-hearts-bar');
    if (!bar) return;
    if (!hardcore) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'flex';
    const full = '❤️'.repeat(Math.max(0, lives));
    const empty = '🖤'.repeat(Math.max(0, MAX_LIVES - lives));
    bar.innerHTML = `<span style="font-weight:800; font-size:12px;">💀 HARDCORE LIVES (${lives}/${MAX_LIVES}):</span><span style="letter-spacing:2px; font-size:14px;">${full}${empty}</span>`;
  }

  function showHardcoreGameOver() {
    if (window.GameAPI && window.GameAPI.clearCurrentStage) {
      window.GameAPI.clearCurrentStage();
    }
    const root = $('stage-root');
    if (!root) return;
    if (window.GameAPI) {
      window.GameAPI.setMilo("0 hearts left! Hardcore run terminated. Better luck next life!", '💀');
    }
    root.innerHTML = `
      <div style="text-align:center; padding:26px 12px;">
        <div style="font-size:56px; margin-bottom:6px;">💀</div>
        <h1 class="stage-title" style="color:var(--danger);">HARDCORE GAME OVER</h1>
        <p class="stage-sub">You lost all <strong>10 hearts</strong>! Milo keeps his undefeated streak.</p>
        <div class="btn-row" style="justify-content:center; margin-top:22px;">
          <button class="btn btn-danger" id="hc-retry-btn" style="padding:12px 24px;">🔄 Retry Hardcore (Stage 1)</button>
          <button class="btn btn-secondary" id="hc-exit-btn" style="padding:12px 20px;">Switch to Standard</button>
        </div>
      </div>
    `;
    $('hc-retry-btn').addEventListener('click', () => {
      lives = MAX_LIVES;
      hintsThisRun = 0;
      warpedThisRun = false;
      renderHearts();
      if (resetFn) resetFn();
    });
    $('hc-exit-btn').addEventListener('click', () => {
      setHardcore(false, resetFn);
      if (window.GameAPI) window.GameAPI.jumpToStage(0, "Back to Standard Mode! Unlimited mistakes restored.", '🙂');
    });
  }

  function onError(totalErrors) {
    if (totalErrors >= 1) unlock('first_blood');
    if (totalErrors >= 25) unlock('error_lord');
    if (totalErrors >= 50) unlock('rage_legend');

    if (hardcore && lives > 0) {
      lives = Math.max(0, lives - 1);
      renderHearts();
      if (lives <= 0) {
        showHardcoreGameOver();
      }
    }
  }

  function onMute() { unlock('muted_coward'); }
  function onHint() { hintsThisRun += 1; unlock('hint_beggar'); }
  function onBsodRestartClick() { unlock('clicked_restart'); }
  function onTitleHack() { unlock('title_hacker'); }
  function onPsychicMath() { unlock('psychic_math'); }
  function onOpenMultiplayer() { unlock('social_chaos'); }
  function onWarp() { warpedThisRun = true; }
  function onReplay() { hintsThisRun = 0; warpedThisRun = false; unlock('replay_victim'); }

  function onVictory(elapsedMs, errors, iq, rank, formatTime) {
    const root = $('stage-root');
    if (warpedThisRun) {
      if (window.GameAPI) {
        window.GameAPI.setMilo("Nice warp! Skipped runs don't count for the Speedrun Leaderboard, cheater.", '🚨');
      }
      if (root) {
        const warn = document.createElement('div');
        warn.className = 'pb-banner';
        warn.style.background = '#fef2f2';
        warn.style.borderColor = '#fecaca';
        warn.style.color = '#991b1b';
        warn.innerHTML = '<span>🚨 <strong>Warped Run:</strong> Level-skip was used, so this time was NOT submitted to the Speedrun Leaderboard. Start from Stage 1 (or turn on Hardcore) for an official time!</span>';
        const grid = root.querySelector('.report-grid');
        if (grid) grid.after(warn);
      }
      return;
    }

    unlock('survivor');
    if (hintsThisRun === 0) unlock('no_hints');
    if (errors <= 10) unlock('clean_hands');
    if (elapsedMs < 600000) unlock('speed_demon');
    if (elapsedMs < 300000) unlock('beat_bot');
    if (hardcore) {
      unlock('hardcore_champ');
      store.hardcoreWins = (store.hardcoreWins || 0) + 1;
    }

    // Record legit run to Speedrun Leaderboard!
    store.runs.push({
      name: store.username,
      timeMs: elapsedMs,
      errors,
      hardcore,
      ts: Date.now()
    });
    store.runs.sort((a, b) => a.timeMs - b.timeMs);
    store.runs = store.runs.slice(0, 25);

    let newRecord = false;
    if (store.bestTimeMs === null || elapsedMs < store.bestTimeMs) {
      store.bestTimeMs = elapsedMs;
      newRecord = true;
    }
    if (store.bestErrors === null || errors < store.bestErrors) {
      store.bestErrors = errors;
    }
    saveStore();
    renderLeaderboard();

    // Inject Personal Best + Copy Rage Report button into Victory Screen
    if (!root) return;
    const pbHtml = document.createElement('div');
    pbHtml.className = 'pb-banner';
    pbHtml.innerHTML = `
      <span>🏅 <strong>${store.username}</strong> • PB: <strong>${formatTime(store.bestTimeMs)}</strong> • Fewest Errors: <strong>${store.bestErrors}</strong> ${newRecord ? '✨ NEW PB!' : ''}</span>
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
          `🏆 ${store.username} survived JUST CLICK CONTINUE. (50 Levels)!`,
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
    lives = MAX_LIVES;
    hintsThisRun = 0;
    warpedThisRun = false;
    const hcBtn = $('hardcore-btn');
    const lvSel = $('level-select');
    const jumpLink = $('jump-new-btn');
    if (hcBtn) {
      hcBtn.textContent = hardcore ? '💀 Hardcore: ON' : '💀 Hardcore: OFF';
      hcBtn.classList.toggle('hc-active', hardcore);
    }
    if (lvSel) lvSel.style.display = hardcore ? 'none' : 'inline-block';
    if (jumpLink) jumpLink.style.display = hardcore ? 'none' : 'inline';
    renderHearts();
    if (hardcore && resetCallback) {
      resetCallback();
    }
  }

  function init(resetCallback) {
    resetFn = resetCallback;
    updateBadgeCount();
    syncUsernameUI();
    renderLeaderboard();
    renderHearts();

    // Live split timer
    setInterval(() => {
      const el = $('hud-split');
      if (el) {
        const sec = ((Date.now() - stageStartTs) / 1000).toFixed(1);
        el.textContent = sec + 's';
      }
    }, 100);

    // Username editor in sidebar
    const editBtn = $('sb-edit-user');
    const form = $('sb-user-form');
    const input = $('sb-user-input');
    const saveBtn = $('sb-user-save');
    if (editBtn && form && input && saveBtn) {
      editBtn.addEventListener('click', () => {
        const open = form.style.display === 'flex';
        form.style.display = open ? 'none' : 'flex';
        if (!open) { input.value = store.username; input.focus(); input.select(); }
      });
      const doSave = () => {
        if (setUsername(input.value)) form.style.display = 'none';
      };
      saveBtn.addEventListener('click', doSave);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSave(); });
    }

    // Leaderboard tabs
    const tAll = $('lb-tab-all');
    const tHc = $('lb-tab-hc');
    if (tAll && tHc) {
      tAll.addEventListener('click', () => {
        lbTab = 'all';
        tAll.classList.add('active'); tHc.classList.remove('active');
        renderLeaderboard();
      });
      tHc.addEventListener('click', () => {
        lbTab = 'hardcore';
        tHc.classList.add('active'); tAll.classList.remove('active');
        renderLeaderboard();
      });
    }

    const hcBtn = $('hardcore-btn');
    if (hcBtn) hcBtn.addEventListener('click', () => setHardcore(!hardcore, resetCallback));

    const badgesBtn = $('badges-btn');
    if (badgesBtn) badgesBtn.addEventListener('click', openBadgesModal);

    const mpBtn = $('mp-btn');
    if (mpBtn) mpBtn.addEventListener('click', onOpenMultiplayer);

    const closeBtn = $('badges-close');
    if (closeBtn) closeBtn.addEventListener('click', () => $('badges-modal').classList.remove('open'));

    const modal = $('badges-modal');
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    }
  }

  return {
    init,
    onStageEnter,
    onError,
    onMute,
    onHint,
    onBsodRestartClick,
    onTitleHack,
    onPsychicMath,
    onWarp,
    onReplay,
    onVictory,
    getUsername: () => store.username,
    isHardcore: () => hardcore
  };
})();
