// =========================================================
// Just Click Continue. — Online Party Show (Wheel of Chaos)
// 2–6 Players • Animated Modifier Wheel • Points & Awards
// =========================================================
window.OnlineParty = (function () {
  const $ = (id) => document.getElementById(id);
  const api = () => window.GameAPI;

  const MODIFIERS = [
    { id: 'double',  icon: '🔥', name: 'DOUBLE POINTS',  desc: 'All points earned this round are DOUBLED!' },
    { id: 'strict',  icon: '🚨', name: 'NO MISTAKES',    desc: 'Every User Error costs −50 pts instead of −20!' },
    { id: 'shaky',   icon: '🌪️', name: 'SHAKY CAM',      desc: 'The game wobbles and tilts while you play!' },
    { id: 'ghost',   icon: '👻', name: 'GHOST UI',       desc: 'The stage fades in and out like a haunted house!' },
    { id: 'popups',  icon: '😈', name: 'POP-UP STORM',   desc: 'Milo drops fake Party Alerts every 3.5 seconds!' },
    { id: 'blitz',   icon: '⚡', name: 'BLITZ BONUS',    desc: '1st place gets an extra +150 Speed Bonus!' }
  ];

  // Clean, fast party-friendly stages (excludes ultra-long stages so party rounds feel snappy!)
  const PARTY_POOL = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 42, 43, 45, 46, 47];

  const pt = {
    active: false,
    isHost: false,
    myId: '',
    roomCode: '',
    sendFn: null,       // (msg) => void
    totalRounds: 5,
    roundIdx: 0,
    players: {},        // id -> { id, name, pts, trophies, totalErrors, firsts, roundDone, roundErrors, finishOrder }
    currentMod: null,
    currentStage: 0,
    finishCount: 0,
    roundActive: false,
    modCleanup: null,
    nextTimer: null
  };

  function isActive() { return pt.active && pt.roundActive; }

  function clearMod() {
    if (pt.modCleanup) { pt.modCleanup(); pt.modCleanup = null; }
    const card = $('game-card');
    if (card) {
      card.classList.remove('party-shaky', 'party-ghost');
      card.querySelectorAll('.party-storm-pop').forEach(n => n.remove());
    }
  }

  function stopAll() {
    clearMod();
    clearTimeout(pt.nextTimer);
    pt.active = false;
    pt.roundActive = false;
  }

  function startAsHost(myId, roomCode, playersMap, roundsCount, sendFn) {
    stopAll();
    pt.active = true;
    pt.isHost = true;
    pt.myId = myId;
    pt.roomCode = roomCode;
    pt.sendFn = sendFn;
    pt.totalRounds = Math.min(10, Math.max(3, roundsCount || 5));
    pt.roundIdx = 0;
    pt.players = {};
    Object.values(playersMap).forEach(p => {
      pt.players[p.id] = {
        id: p.id, name: p.name, pts: 0, trophies: 0,
        totalErrors: 0, firsts: 0, roundDone: false, roundErrors: 0, finishOrder: 0
      };
    });
    launchRoundAsHost();
  }

  function launchRoundAsHost() {
    clearMod();
    clearTimeout(pt.nextTimer);
    pt.finishCount = 0;
    Object.values(pt.players).forEach(p => {
      p.roundDone = false;
      p.roundErrors = 0;
      p.finishOrder = 0;
    });

    const mod = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
    const stageIdx = PARTY_POOL[Math.floor(Math.random() * PARTY_POOL.length)];
    pt.currentMod = mod;
    pt.currentStage = stageIdx;

    const payload = {
      type: 'pt_round_spin',
      roundIdx: pt.roundIdx,
      totalRounds: pt.totalRounds,
      modId: mod.id,
      stageIdx,
      players: pt.players,
      roomCode: pt.roomCode
    };
    pt.sendFn(payload);
    showWheelAndStart(payload);
  }

  function handleMessage(myId, isHost, sendFn, senderId, msg) {
    pt.myId = myId;
    pt.isHost = isHost;
    pt.sendFn = sendFn;

    if (msg.type === 'pt_round_spin') {
      pt.active = true;
      pt.roomCode = msg.roomCode || pt.roomCode;
      pt.roundIdx = msg.roundIdx;
      pt.totalRounds = msg.totalRounds;
      pt.players = msg.players;
      pt.currentMod = MODIFIERS.find(m => m.id === msg.modId) || MODIFIERS[0];
      pt.currentStage = msg.stageIdx;
      showWheelAndStart(msg);
    } else if (msg.type === 'pt_finish' && isHost) {
      recordPlayerFinish(senderId, msg.errors || 0);
    } else if (msg.type === 'pt_state' && !isHost) {
      pt.players = msg.players;
      renderPartyBanner();
      if (pt.players[pt.myId] && pt.players[pt.myId].roundDone && pt.roundActive) {
        renderWaitingIntermission();
      }
    } else if (msg.type === 'pt_round_end' && !isHost) {
      pt.players = msg.players;
      showRoundStandings();
    } else if (msg.type === 'pt_finale' && !isHost) {
      pt.players = msg.players;
      showPartyFinale();
    }
  }

  function showWheelAndStart(msg) {
    clearMod();
    pt.roundActive = false;
    const modal = $('mp-modal');
    if (modal) modal.classList.remove('open');
    if (api().clearCurrentStage) api().clearCurrentStage();

    const mod = pt.currentMod;
    renderPartyBanner();

    const root = $('stage-root');
    root.innerHTML = `
      <div style="text-align:center; padding:18px 8px;">
        <div style="font-size:12px; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; color:var(--primary);">
          🎉 PARTY SHOW • ROUND ${pt.roundIdx + 1} OF ${pt.totalRounds}
        </div>
        <h1 class="stage-title" style="margin-top:6px;">Spinning Milo's Wheel of Chaos...</h1>
        <div class="wheel-box" id="pt-wheel">🎰</div>
        <div id="pt-mod-reveal" style="min-height:46px; margin-top:10px; font-size:14px; color:var(--muted);">Get ready!</div>
      </div>
    `;

    // Fun rapid-spin animation landing on the synced modifier!
    let spins = 0;
    const spinInt = setInterval(() => {
      const m = MODIFIERS[spins % MODIFIERS.length];
      const w = $('pt-wheel');
      if (w) w.innerHTML = `<span style="font-size:38px;">${m.icon}</span> <span style="font-size:20px; font-weight:900;">${m.name}</span>`;
      api().AudioFX.click();
      spins += 1;
      if (spins >= 11) {
        clearInterval(spinInt);
        if (w) {
          w.classList.add('landed');
          w.innerHTML = `<span style="font-size:40px;">${mod.icon}</span> <span style="font-size:22px; font-weight:900;">${mod.name}</span>`;
        }
        api().AudioFX.ding();
        const rev = $('pt-mod-reveal');
        if (rev) rev.innerHTML = `<strong style="color:var(--text);">${mod.desc}</strong>`;
        api().setMilo(`Round ${pt.roundIdx + 1} Modifier: ${mod.name}! Good luck!`, '🎡');

        pt.nextTimer = setTimeout(() => {
          beginPartyRound();
        }, 1450);
      }
    }, 115);
  }

  function applyModifierEffects(mod) {
    const card = $('game-card');
    if (!card || !mod) return;
    if (mod.id === 'shaky') {
      card.classList.add('party-shaky');
    } else if (mod.id === 'ghost') {
      card.classList.add('party-ghost');
    } else if (mod.id === 'popups') {
      const intId = setInterval(() => {
        if (!pt.roundActive) return;
        const pop = document.createElement('div');
        pop.className = 'on-sabotage party-storm-pop';
        pop.style.left = (20 + Math.random() * 220) + 'px';
        pop.style.right = 'auto';
        pop.innerHTML = `
          <div style="font-weight:900; font-size:13px;">😈 PARTY POP-UP STORM!</div>
          <div style="font-size:11.5px; margin:4px 0 6px;">Milo just wanted to say hi.</div>
          <button class="btn btn-secondary" style="padding:4px 10px; font-size:11px;" type="button">Close</button>
        `;
        card.appendChild(pop);
        const rm = () => pop.remove();
        pop.querySelector('button').addEventListener('click', rm);
        setTimeout(rm, 2200);
      }, 3400);
      pt.modCleanup = () => clearInterval(intId);
    }
  }

  function beginPartyRound() {
    pt.roundActive = true;
    const me = pt.players[pt.myId];
    if (me) { me.roundErrors = 0; me.roundDone = false; }
    renderPartyBanner();
    applyModifierEffects(pt.currentMod);
    api().jumpToStage(pt.currentStage, `🎉 ${pt.currentMod.icon} ${pt.currentMod.name} ACTIVE! Race to finish!`, '🎉');
  }

  function renderPartyBanner() {
    const banner = $('mp-banner');
    if (!banner || !pt.active) return;
    banner.style.display = 'flex';
    const me = pt.players[pt.myId];
    const modTxt = pt.currentMod ? `${pt.currentMod.icon} ${pt.currentMod.name}` : 'Spinning...';
    banner.innerHTML = `
      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
        🎉 <strong>Party Rd ${pt.roundIdx + 1}/${pt.totalRounds}</strong> • ${modTxt} • Pts: <strong>${me ? me.pts : 0}</strong> (🏆${me ? me.trophies : 0})
      </span>
      <button class="btn btn-secondary" id="pt-leave-btn" style="padding:4px 10px; font-size:11.5px; flex-shrink:0;">Leave</button>
    `;
    $('pt-leave-btn').addEventListener('click', () => {
      stopAll();
      if (window.OnlineMP && window.OnlineMP.leave) window.OnlineMP.leave();
    });
  }

  function onPartyError() {
    if (!isActive()) return;
    const me = pt.players[pt.myId];
    if (me) me.roundErrors += 1;
  }

  function onPartyStageCleared() {
    if (!isActive()) return false;
    clearMod();
    const me = pt.players[pt.myId];
    const errs = me ? me.roundErrors : 0;
    if (me) me.roundDone = true;

    if (pt.isHost) {
      recordPlayerFinish(pt.myId, errs);
    } else {
      pt.sendFn({ type: 'pt_finish', errors: errs });
      renderWaitingIntermission();
    }
    return true;
  }

  function recordPlayerFinish(pid, roundErrors) {
    const p = pt.players[pid];
    if (!p || p.roundDone && p.finishOrder > 0) return;

    pt.finishCount += 1;
    p.roundDone = true;
    p.roundErrors = roundErrors;
    p.totalErrors += roundErrors;
    p.finishOrder = pt.finishCount;

    const placePts = [200, 140, 100, 70, 50, 40][pt.finishCount - 1] || 40;
    const errPenalty = (pt.currentMod && pt.currentMod.id === 'strict') ? 50 : 20;
    const blitz = (pt.currentMod && pt.currentMod.id === 'blitz' && pt.finishCount === 1) ? 150 : 0;
    const mult = (pt.currentMod && pt.currentMod.id === 'double') ? 2 : 1;

    const gained = Math.max(10, (placePts + blitz - roundErrors * errPenalty) * mult);
    p.pts += gained;
    p.lastGain = gained;
    if (pt.finishCount === 1) {
      p.trophies += 1;
      p.firsts += 1;
    }

    pt.sendFn({ type: 'pt_state', players: pt.players });

    const allDone = Object.values(pt.players).every(x => x.roundDone);
    if (allDone) {
      endRoundAsHost();
    } else if (pid === pt.myId) {
      renderWaitingIntermission();
    }
  }

  function endRoundAsHost() {
    clearTimeout(pt.nextTimer);
    pt.roundActive = false;
    clearMod();
    if (pt.roundIdx + 1 >= pt.totalRounds) {
      pt.sendFn({ type: 'pt_finale', players: pt.players });
      showPartyFinale();
    } else {
      pt.sendFn({ type: 'pt_round_end', players: pt.players });
      showRoundStandings();
      pt.nextTimer = setTimeout(() => {
        pt.roundIdx += 1;
        launchRoundAsHost();
      }, 3400);
    }
  }

  function renderWaitingIntermission() {
    if (api().clearCurrentStage) api().clearCurrentStage();
    const doneCount = Object.values(pt.players).filter(p => p.roundDone).length;
    const total = Object.keys(pt.players).length;
    const root = $('stage-root');
    root.innerHTML = `
      <div style="text-align:center; padding:26px 10px;">
        <div style="font-size:44px;">🏁</div>
        <h1 class="stage-title">Round ${pt.roundIdx + 1} Cleared!</h1>
        <p class="stage-sub">Waiting for other players to finish (${doneCount} / ${total})...</p>
        ${pt.isHost ? '<button class="btn btn-secondary" id="pt-force-next" style="margin-top:14px; font-size:12.5px;">Skip Slowpokes →</button>' : ''}
      </div>
    `;
    const skip = $('pt-force-next');
    if (skip) skip.addEventListener('click', endRoundAsHost);
  }

  function showRoundStandings() {
    clearMod();
    pt.roundActive = false;
    if (api().clearCurrentStage) api().clearCurrentStage();
    api().AudioFX.ding();
    const sorted = Object.values(pt.players).sort((a, b) => b.pts - a.pts);
    const medals = ['🥇', '🥈', '🥉'];

    const root = $('stage-root');
    root.innerHTML = `
      <div>
        <h1 class="stage-title">🎉 Round ${pt.roundIdx + 1} Results</h1>
        <p class="stage-sub">Next Wheel of Chaos spin coming up in 3 seconds...</p>
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:14px;">
          ${sorted.map((p, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-radius:10px; background:${i === 0 ? '#fefce8' : '#f8fafc'}; border:1.5px solid ${i === 0 ? '#fde047' : 'var(--border)'}; font-size:13.5px;">
              <span><strong>${medals[i] || (i + 1)} ${p.name}</strong> ${p.id === pt.myId ? '(You)' : ''}</span>
              <span><strong>${p.pts} pts</strong> <span style="color:var(--success); font-size:12px;">(+${p.lastGain || 0})</span> • 🏆 ${p.trophies}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function showPartyFinale() {
    clearMod();
    pt.roundActive = false;
    if (api().clearCurrentStage) api().clearCurrentStage();
    api().AudioFX.win();
    if (api().launchConfetti) api().launchConfetti();

    const list = Object.values(pt.players);
    const byPts = [...list].sort((a, b) => b.pts - a.pts);
    const byFirsts = [...list].sort((a, b) => b.firsts - a.firsts);
    const byMostErr = [...list].sort((a, b) => b.totalErrors - a.totalErrors);
    const byLeastErr = [...list].sort((a, b) => a.totalErrors - b.totalErrors);

    const awards = [
      { icon: '👑', title: 'Party Champion', winner: byPts[0].name, sub: `${byPts[0].pts} pts • 🏆 ${byPts[0].trophies}` },
      { icon: '⚡', title: 'Speed Demon', winner: byFirsts[0].name, sub: `${byFirsts[0].firsts} first-place wins` },
      { icon: '💀', title: 'Biggest Victim', winner: byMostErr[0].name, sub: `${byMostErr[0].totalErrors} total errors` },
      { icon: '🧊', title: 'Cold-Blooded', winner: byLeastErr[0].name, sub: `Only ${byLeastErr[0].totalErrors} errors` }
    ];

    const root = $('stage-root');
    root.innerHTML = `
      <div>
        <h1 class="stage-title">🎉 PARTY SHOW AWARDS!</h1>
        <p class="stage-sub">Crown goes to <strong>${byPts[0].name}</strong>! Here are the official Party Superlatives:</p>
        <div class="report-grid" style="margin:12px 0 16px;">
          ${awards.map(a => `
            <div class="stat-card" style="padding:11px;">
              <div style="font-size:22px;">${a.icon}</div>
              <div class="stat-label">${a.title}</div>
              <div style="font-size:16px; font-weight:900; margin-top:2px;">${a.winner}</div>
              <div style="font-size:11px; color:var(--muted);">${a.sub}</div>
            </div>
          `).join('')}
        </div>
        <div class="btn-row" style="justify-content:center;">
          ${pt.isHost ? '<button class="btn btn-primary" id="pt-rematch">🎉 Play Another Party!</button>' : '<span style="font-size:12.5px; color:var(--muted);">Waiting for host...</span>'}
          <button class="btn btn-secondary" id="pt-leave-end">Leave Party</button>
        </div>
      </div>
    `;
    api().setMilo(`${byPts[0].name} wins the Party Show! ${byMostErr[0].name}, please sit down.`, '🎉');

    const rm = $('pt-rematch');
    if (rm) rm.addEventListener('click', () => startAsHost(pt.myId, pt.roomCode, pt.players, pt.totalRounds, pt.sendFn));
    $('pt-leave-end').addEventListener('click', () => {
      stopAll();
      if (window.OnlineMP && window.OnlineMP.leave) window.OnlineMP.leave();
    });
  }

  return {
    isActive,
    startAsHost,
    handleMessage,
    onPartyError,
    onPartyStageCleared,
    stopAll
  };
})();
