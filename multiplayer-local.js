// =========================================================
// Just Click Continue. — Local Multiplayer Module
// Mode A: Pass-and-Play Hot-Seat Gauntlet (2–4 Players)
// Mode B: Simultaneous Split-Screen 1v1 (WASD vs Arrows)
// =========================================================
window.LocalMP = (function () {
  const $ = (id) => document.getElementById(id);
  const api = () => window.GameAPI;

  // ---------------------------------------------------------
  // Hot-Seat State
  // ---------------------------------------------------------
  const hs = {
    active: false,
    players: [],       // [{ name, timeMs, errors, scoreMs }]
    playlist: [],      // array of stage indices (0..49)
    playerIdx: 0,
    stepIdx: 0,
    turnStartTs: 0,
    turnErrors: 0
  };

  function isHotSeatActive() { return hs.active; }

  function pickPlaylist(count, poolType) {
    let pool = [];
    if (poolType === 'classic') {
      pool = Array.from({ length: 14 }, (_, i) => i);
    } else if (poolType === 'nightmare') {
      pool = Array.from({ length: 20 }, (_, i) => 29 + i); // stages 30..49
    } else {
      // Random mix across stages 1..49 (excluding 50 so turns stay snappy)
      pool = Array.from({ length: 49 }, (_, i) => i);
    }
    return pool.sort(() => Math.random() - 0.5).slice(0, count);
  }

  function startHotSeat(names, count, poolType) {
    hs.active = true;
    hs.players = names.map(n => ({ name: n.trim() || 'Player', timeMs: 0, errors: 0, scoreMs: 0 }));
    hs.playlist = pickPlaylist(count, poolType);
    hs.playerIdx = 0;
    hs.stepIdx = 0;
    closeModal();
    showHotSeatHandoff();
  }

  function showHotSeatHandoff() {
    const p = hs.players[hs.playerIdx];
    const banner = $('mp-banner');
    if (banner) {
      banner.style.display = 'flex';
      banner.innerHTML = `<span>🏁 Hot-Seat • <strong>${p.name}</strong> (Up Next) • ${hs.playlist.length} Stages</span><button class="btn btn-secondary" id="mp-exit-btn" style="padding:4px 10px; font-size:11.5px;">Exit MP</button>`;
      $('mp-exit-btn').addEventListener('click', exitHotSeat);
    }

    const root = $('stage-root');
    if (api().clearCurrentStage) api().clearCurrentStage();
    root.innerHTML = `
      <div style="text-align:center; padding:26px 10px;">
        <div style="font-size:48px; margin-bottom:8px;">🎮</div>
        <h1 class="stage-title">Pass the Device to <span style="color:var(--primary)">${p.name}</span>!</h1>
        <p class="stage-sub">You'll play <strong>${hs.playlist.length} stages</strong>. Every User Error adds a <strong>+3s penalty</strong> to your final time!</p>
        <div style="margin-top:22px;">
          <button class="btn btn-primary" id="hs-go-btn" style="padding:14px 32px; font-size:16px;">Ready — Start ${p.name}'s Turn →</button>
        </div>
      </div>
    `;
    api().setMilo(`${p.name}, step right up! Let's see how badly you do.`, '😈');

    $('hs-go-btn').addEventListener('click', () => {
      hs.stepIdx = 0;
      hs.turnErrors = 0;
      hs.turnStartTs = Date.now();
      api().AudioFX.ding();
      launchHotSeatStage();
    });
  }

  function launchHotSeatStage() {
    const p = hs.players[hs.playerIdx];
    const stageIndex = hs.playlist[hs.stepIdx];
    const banner = $('mp-banner');
    if (banner) {
      banner.style.display = 'flex';
      banner.innerHTML = `<span>🏁 Hot-Seat • <strong>${p.name}</strong> • Stage ${hs.stepIdx + 1} / ${hs.playlist.length} • Turn Errors: <strong>${hs.turnErrors}</strong> (+${hs.turnErrors * 3}s)</span><button class="btn btn-secondary" id="mp-exit-btn" style="padding:4px 10px; font-size:11.5px;">Exit MP</button>`;
      $('mp-exit-btn').addEventListener('click', exitHotSeat);
    }
    api().jumpToStage(stageIndex, null);
  }

  function onHotSeatError() {
    if (!hs.active) return;
    hs.turnErrors += 1;
    const p = hs.players[hs.playerIdx];
    const banner = $('mp-banner');
    if (banner && p) {
      banner.innerHTML = `<span>🏁 Hot-Seat • <strong>${p.name}</strong> • Stage ${hs.stepIdx + 1} / ${hs.playlist.length} • Turn Errors: <strong>${hs.turnErrors}</strong> (+${hs.turnErrors * 3}s)</span><button class="btn btn-secondary" id="mp-exit-btn" style="padding:4px 10px; font-size:11.5px;">Exit MP</button>`;
      $('mp-exit-btn').addEventListener('click', exitHotSeat);
    }
  }

  function onHotSeatStageCleared() {
    if (!hs.active) return false;
    hs.stepIdx += 1;
    if (hs.stepIdx < hs.playlist.length) {
      launchHotSeatStage();
      return true;
    }
    // Player finished their turn!
    const p = hs.players[hs.playerIdx];
    p.timeMs = Date.now() - hs.turnStartTs;
    p.errors = hs.turnErrors;
    p.scoreMs = p.timeMs + p.errors * 3000;

    hs.playerIdx += 1;
    if (hs.playerIdx < hs.players.length) {
      showHotSeatHandoff();
    } else {
      showHotSeatResults();
    }
    return true;
  }

  function fmtSec(ms) {
    return (ms / 1000).toFixed(1) + 's';
  }

  function showHotSeatResults() {
    if (api().clearCurrentStage) api().clearCurrentStage();
    api().AudioFX.win();
    if (api().launchConfetti) api().launchConfetti();

    const sorted = [...hs.players].sort((a, b) => a.scoreMs - b.scoreMs);
    const worst = [...hs.players].sort((a, b) => b.errors - a.errors)[0];
    const medals = ['🥇', '🥈', '🥉', '💀'];

    const root = $('stage-root');
    root.innerHTML = `
      <div>
        <h1 class="stage-title">🏆 Hot-Seat Podium!</h1>
        <p class="stage-sub">Winner: <strong>${sorted[0].name}</strong>! Biggest Victim: <strong>${worst.name}</strong> (${worst.errors} errors).</p>
        <div style="display:flex; flex-direction:column; gap:8px; margin:14px 0 20px;">
          ${sorted.map((p, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:11px 14px; border-radius:10px; background:${i === 0 ? '#fefce8' : '#f8fafc'}; border:1.5px solid ${i === 0 ? '#fde047' : 'var(--border)'}; font-size:13.5px;">
              <span><strong>${medals[i] || '•'} ${p.name}</strong></span>
              <span style="color:var(--muted); font-variant-numeric:tabular-nums;">
                Time ${fmtSec(p.timeMs)} + ${p.errors} err (+${p.errors * 3}s) = <strong style="color:var(--text);">${fmtSec(p.scoreMs)}</strong>
              </span>
            </div>
          `).join('')}
        </div>
        <div class="btn-row" style="justify-content:center;">
          <button class="btn btn-primary" id="hs-rematch">Rematch (New Stages)</button>
          <button class="btn btn-secondary" id="hs-solo">Back to Solo</button>
        </div>
      </div>
    `;
    api().setMilo(`${sorted[0].name} survived best. ${worst.name}, please consider a new mouse.`, '🏆');

    $('hs-rematch').addEventListener('click', () => {
      startHotSeat(hs.players.map(p => p.name), hs.playlist.length, 'mix');
    });
    $('hs-solo').addEventListener('click', exitHotSeat);
  }

  function exitHotSeat() {
    hs.active = false;
    const banner = $('mp-banner');
    if (banner) banner.style.display = 'none';
    api().jumpToStage(0, "Back to solo mode! Missed me?", '🙂');
  }

  // ---------------------------------------------------------
  // Mode B: Simultaneous Split-Screen 1v1 (WASD vs Arrows)
  // ---------------------------------------------------------
  let splitCleanups = [];
  function clearSplit() {
    splitCleanups.forEach(fn => fn());
    splitCleanups = [];
  }

  function startSplitScreen(p1Name, p2Name) {
    closeModal();
    clearSplit();
    const overlay = $('split-overlay');
    overlay.classList.add('open');

    const names = [p1Name.trim() || 'Player 1', p2Name.trim() || 'Player 2'];
    const scores = [0, 0];
    let roundIdx = 0;

    const rounds = [
      { title: 'Round 1: Red Light / Green Light Spam', fn: splitRound_RedGreen },
      { title: 'Round 2: Stroop Direction Trap', fn: splitRound_Stroop },
      { title: 'Round 3: Seesaw Balance Duel', fn: splitRound_Seesaw },
      { title: 'Round 4: Don\'t Touch Anything Standoff', fn: splitRound_DontTouch },
      { title: 'Round 5: Simon Speed Race', fn: splitRound_Simon }
    ];

    function updateHeader(title) {
      $('sp-title').textContent = title;
      $('sp-score').textContent = `${names[0]}  ${scores[0]} — ${scores[1]}  ${names[1]}`;
    }

    function sendGarbage(victimIdx, msg) {
      const side = $(victimIdx === 0 ? 'sp-p1' : 'sp-p2');
      if (!side) return;
      const g = document.createElement('div');
      g.className = 'sp-garbage';
      g.textContent = msg || '⚠️ WINDOWS UPDATE: 99%';
      side.appendChild(g);
      setTimeout(() => g.remove(), 1450);
    }

    function winRound(winnerIdx, reason) {
      clearSplit();
      scores[winnerIdx] += 1;
      api().AudioFX.ding();
      updateHeader(`${names[winnerIdx]} wins the round!`);
      $('sp-p1').innerHTML = `<div class="sp-msg">${winnerIdx === 0 ? '🏆 ROUND WIN!' : '💀 DEFEATED'}<div class="sp-sub">${reason}</div></div>`;
      $('sp-p2').innerHTML = `<div class="sp-msg">${winnerIdx === 1 ? '🏆 ROUND WIN!' : '💀 DEFEATED'}<div class="sp-sub">${reason}</div></div>`;

      const t = setTimeout(() => {
        roundIdx += 1;
        if (scores[0] >= 3 || scores[1] >= 3 || roundIdx >= rounds.length) {
          showSplitWinner();
        } else {
          runNextRound();
        }
      }, 1700);
      splitCleanups.push(() => clearTimeout(t));
    }

    function showSplitWinner() {
      clearSplit();
      api().AudioFX.win();
      if (api().launchConfetti) api().launchConfetti();
      const champ = scores[0] > scores[1] ? names[0] : (scores[1] > scores[0] ? names[1] : 'TIE!');
      updateHeader(`🏆 MATCH OVER — ${champ === 'TIE!' ? 'IT\'S A TIE!' : champ + ' WINS!'}`);
      const html = `
        <div class="sp-msg" style="grid-column:1 / -1;">
          <div style="font-size:46px;">👑</div>
          <div style="font-size:26px; font-weight:900;">${champ === 'TIE!' ? 'Dead Tie!' : champ + ' Takes the Crown!'}</div>
          <div class="sp-sub" style="margin:8px 0 18px;">Final Score: ${names[0]} ${scores[0]} — ${scores[1]} ${names[1]}</div>
          <div style="display:flex; gap:10px; justify-content:center;">
            <button class="btn btn-primary" id="sp-rematch">Rematch!</button>
            <button class="btn btn-secondary" id="sp-close-end">Exit Split-Screen</button>
          </div>
        </div>
      `;
      $('sp-p1').innerHTML = html;
      $('sp-p2').innerHTML = `<div class="sp-msg"><div style="font-size:36px;">😈</div><div>Milo approves of this chaos.</div></div>`;
      $('sp-rematch').addEventListener('click', () => startSplitScreen(names[0], names[1]));
      $('sp-close-end').addEventListener('click', closeSplit);
    }

    function runNextRound() {
      clearSplit();
      const r = rounds[roundIdx];
      updateHeader(r.title);
      r.fn(names, winRound, sendGarbage);
    }

    $('sp-exit').onclick = closeSplit;
    runNextRound();
  }

  function closeSplit() {
    clearSplit();
    $('split-overlay').classList.remove('open');
  }

  // --- Split Round 1: Red Light / Green Light Spam ---
  function splitRound_RedGreen(names, onWin, sendGarbage) {
    const pct = [0, 0];
    const sent50 = [false, false];
    let light = 'GREEN';

    const drawSide = (i, keyName) => `
      <div class="sp-head">${names[i]} <span class="sp-key">${keyName}</span></div>
      <div class="sp-light" id="rg-l-${i}">🟢 GREEN — SPAM!</div>
      <div class="progress-track" style="height:18px; width:100%; margin:14px 0;"><div class="progress-fill" id="rg-b-${i}" style="width:0%; transition:width 0.06s;"></div></div>
      <div style="font-size:28px; font-weight:900;" id="rg-p-${i}">0%</div>
    `;
    $('sp-p1').innerHTML = drawSide(0, 'SPACE');
    $('sp-p2').innerHTML = drawSide(1, 'ENTER');

    function setLight(st) {
      light = st;
      for (let i = 0; i < 2; i++) {
        const el = $(`rg-l-${i}`);
        if (!el) continue;
        el.className = 'sp-light ' + st.toLowerCase();
        el.textContent = st === 'GREEN' ? '🟢 GREEN — SPAM!' : (st === 'WARN' ? '🟡 STOP SOON!' : '🔴 RED — FREEZE!');
      }
    }

    let lTimer = null;
    function cycle() {
      setLight('GREEN');
      lTimer = setTimeout(() => {
        setLight('WARN');
        api().AudioFX.dodge();
        lTimer = setTimeout(() => {
          setLight('RED');
          api().AudioFX.error();
          lTimer = setTimeout(cycle, 1100);
        }, 700);
      }, 1500 + Math.random() * 900);
    }
    cycle();

    function onKey(e) {
      let idx = -1;
      if (e.code === 'Space') idx = 0;
      else if (e.code === 'Enter') idx = 1;
      if (idx === -1) return;
      e.preventDefault();

      if (light === 'RED') {
        pct[idx] = Math.max(0, pct[idx] - 25);
        api().AudioFX.error();
      } else {
        pct[idx] = Math.min(100, pct[idx] + 6.5);
        api().AudioFX.click();
        if (!sent50[idx] && pct[idx] >= 50) {
          sent50[idx] = true;
          sendGarbage(1 - idx, '⚠️ FAKE POP-UP ATTACK!');
        }
      }
      $(`rg-b-${idx}`).style.width = pct[idx] + '%';
      $(`rg-p-${idx}`).textContent = Math.floor(pct[idx]) + '%';
      if (pct[idx] >= 100) {
        onWin(idx, `${names[idx]} hit 100% first!`);
      }
    }

    window.addEventListener('keydown', onKey);
    splitCleanups.push(() => { clearTimeout(lTimer); window.removeEventListener('keydown', onKey); });
  }

  // --- Split Round 2: Stroop Direction Trap (First to 5) ---
  function splitRound_Stroop(names, onWin, sendGarbage) {
    const DIRS = [
      { name: 'UP', sym: '⬆️', k0: 'KeyW', k1: 'ArrowUp' },
      { name: 'DOWN', sym: '⬇️', k0: 'KeyS', k1: 'ArrowDown' },
      { name: 'LEFT', sym: '⬅️', k0: 'KeyA', k1: 'ArrowLeft' },
      { name: 'RIGHT', sym: '➡️', k0: 'KeyD', k1: 'ArrowRight' }
    ];
    const pts = [0, 0];
    const q = [null, null];

    const drawSide = (i, keys) => `
      <div class="sp-head">${names[i]} <span class="sp-key">${keys}</span></div>
      <div style="font-size:13px; font-weight:800; color:var(--primary);" id="st2-pts-${i}">Score: 0 / 5</div>
      <div style="font-size:12px; font-weight:700; margin-top:10px;" id="st2-rule-${i}"></div>
      <div style="font-size:38px; font-weight:900; margin:10px 0;" id="st2-show-${i}"></div>
    `;
    $('sp-p1').innerHTML = drawSide(0, 'W A S D');
    $('sp-p2').innerHTML = drawSide(1, '↑ ↓ ← →');

    function nextFor(i) {
      const mode = Math.random() < 0.5 ? 'ARROW' : 'WORD';
      const arrow = DIRS[Math.floor(Math.random() * 4)];
      const others = DIRS.filter(d => d.name !== arrow.name);
      const word = others[Math.floor(Math.random() * others.length)];
      q[i] = mode === 'ARROW' ? arrow : word;
      $(`st2-rule-${i}`).innerHTML = mode === 'ARROW'
        ? 'Press the <strong style="color:var(--danger)">ARROW</strong>:'
        : 'Press the <strong style="color:var(--primary)">WORD</strong>:';
      $(`st2-show-${i}`).textContent = `${arrow.sym} ${word.name}`;
    }

    nextFor(0); nextFor(1);

    function onKey(e) {
      const d0 = DIRS.find(d => d.k0 === e.code);
      const d1 = DIRS.find(d => d.k1 === e.code);
      if (!d0 && !d1) return;
      e.preventDefault();
      const idx = d0 ? 0 : 1;
      const chosen = d0 || d1;
      if (chosen.name === q[idx].name) {
        pts[idx] += 1;
        api().AudioFX.click();
        $(`st2-pts-${idx}`).textContent = `Score: ${pts[idx]} / 5`;
        if (pts[idx] === 3) sendGarbage(1 - idx, '😈 MILO DISTRACTION!');
        if (pts[idx] >= 5) onWin(idx, `${names[idx]} nailed 5 Stroop directions first!`);
        else nextFor(idx);
      } else {
        pts[idx] = Math.max(0, pts[idx] - 1);
        api().AudioFX.error();
        $(`st2-pts-${idx}`).textContent = `Score: ${pts[idx]} / 5`;
        nextFor(idx);
      }
    }

    window.addEventListener('keydown', onKey);
    splitCleanups.push(() => window.removeEventListener('keydown', onKey));
  }

  // --- Split Round 3: Seesaw Balance Duel (Hold 5.0s) ---
  function splitRound_Seesaw(names, onWin) {
    const pos = [50, 50], vel = [0.4, -0.4], held = [0, 0];

    const drawSide = (i, keys) => `
      <div class="sp-head">${names[i]} <span class="sp-key">${keys}</span></div>
      <div style="font-size:14px; font-weight:800; color:var(--success);" id="sb-t-${i}">0.0s / 5.0s</div>
      <div style="position:relative; height:52px; width:100%; background:#f1f5f9; border:1.5px solid var(--border); border-radius:10px; margin-top:16px; overflow:hidden;">
        <div style="position:absolute; left:34%; width:32%; top:0; bottom:0; background:rgba(34,197,94,0.22); border-left:2px dashed #16a34a; border-right:2px dashed #16a34a;"></div>
        <div id="sb-b-${i}" style="position:absolute; top:11px; width:26px; height:26px; border-radius:50%; background:${i === 0 ? '#2563eb' : '#db2777'};"></div>
      </div>
    `;
    $('sp-p1').innerHTML = drawSide(0, 'A / D');
    $('sp-p2').innerHTML = drawSide(1, '← / →');

    function onKey(e) {
      if (e.code === 'KeyA') vel[0] -= 0.9;
      else if (e.code === 'KeyD') vel[0] += 0.9;
      else if (e.code === 'ArrowLeft') { e.preventDefault(); vel[1] -= 0.9; }
      else if (e.code === 'ArrowRight') { e.preventDefault(); vel[1] += 0.9; }
    }
    window.addEventListener('keydown', onKey);

    const poke = setInterval(() => {
      vel[0] += (Math.random() < 0.5 ? -1 : 1) * 0.85;
      vel[1] += (Math.random() < 0.5 ? -1 : 1) * 0.85;
    }, 1500);

    const tick = setInterval(() => {
      for (let i = 0; i < 2; i++) {
        vel[i] += (pos[i] - 50) * 0.009;
        vel[i] *= 0.95;
        pos[i] = Math.max(5, Math.min(95, pos[i] + vel[i]));
        $(`sb-b-${i}`).style.left = `calc(${pos[i]}% - 13px)`;
        if (pos[i] >= 34 && pos[i] <= 66) {
          held[i] += 0.05;
          $(`sb-t-${i}`).textContent = `${held[i].toFixed(1)}s / 5.0s`;
          if (held[i] >= 5.0) {
            onWin(i, `${names[i]} balanced for 5.0 seconds first!`);
            return;
          }
        }
      }
    }, 50);

    splitCleanups.push(() => { clearInterval(poke); clearInterval(tick); window.removeEventListener('keydown', onKey); });
  }

  // --- Split Round 4: Don't Touch Anything Standoff ---
  function splitRound_DontTouch(names, onWin) {
    let left = 5.5, readyGo = false, grace = true;
    const drawSide = (i, key) => `
      <div class="sp-head">${names[i]} <span class="sp-key">${key}</span></div>
      <div style="font-size:44px; font-weight:900; color:#0284c7; margin:12px 0;" id="dt4-t-${i}">5.5s</div>
      <div style="font-size:13px; font-weight:700;" id="dt4-m-${i}">Hands off! Don't press ${key} until GO!</div>
    `;
    $('sp-p1').innerHTML = drawSide(0, 'SPACE');
    $('sp-p2').innerHTML = drawSide(1, 'ENTER');

    const gTimer = setTimeout(() => { grace = false; }, 600);
    const tick = setInterval(() => {
      left = Math.max(0, left - 0.1);
      for (let i = 0; i < 2; i++) {
        $(`dt4-t-${i}`).textContent = left > 0 ? left.toFixed(1) + 's' : 'GO!!';
        if (left <= 3.2 && left > 2.0) $(`dt4-m-${i}`).innerHTML = '<span style="color:var(--danger)">⚠️ PRESS NOW TO INSTANT WIN!!</span>';
        if (left <= 0) {
          readyGo = true;
          $(`dt4-t-${i}`).style.color = 'var(--success)';
          $(`dt4-m-${i}`).textContent = 'PRESS NOW!!';
        }
      }
      if (left <= 0) { clearInterval(tick); api().AudioFX.ding(); }
    }, 100);

    function onKey(e) {
      if (grace) return;
      let idx = -1;
      if (e.code === 'Space') idx = 0;
      else if (e.code === 'Enter') idx = 1;
      if (idx === -1) return;
      e.preventDefault();
      if (readyGo) {
        onWin(idx, `${names[idx]} won the quick-draw on GO!`);
      } else {
        onWin(1 - idx, `${names[idx]} flinched early!`);
      }
    }

    window.addEventListener('keydown', onKey);
    splitCleanups.push(() => { clearTimeout(gTimer); clearInterval(tick); window.removeEventListener('keydown', onKey); });
  }

  // --- Split Round 5: Simon Speed Race ---
  function splitRound_Simon(names, onWin) {
    const DIRS = [
      { sym: '⬆️', k0: 'KeyW', k1: 'ArrowUp' },
      { sym: '⬇️', k0: 'KeyS', k1: 'ArrowDown' },
      { sym: '⬅️', k0: 'KeyA', k1: 'ArrowLeft' },
      { sym: '➡️', k0: 'KeyD', k1: 'ArrowRight' }
    ];
    const seq = Array.from({ length: 6 }, () => Math.floor(Math.random() * 4));
    const idxArr = [0, 0];

    function renderSide(i, keys) {
      const side = $(i === 0 ? 'sp-p1' : 'sp-p2');
      side.innerHTML = `
        <div class="sp-head">${names[i]} <span class="sp-key">${keys}</span></div>
        <div style="font-size:12px; color:var(--muted); margin-bottom:10px;">Type the sequence in order!</div>
        <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap; font-size:26px;">
          ${seq.map((d, k) => `<span style="padding:4px 8px; border-radius:8px; background:${k < idxArr[i] ? '#dcfce7' : '#f1f5f9'}; opacity:${k < idxArr[i] ? 0.5 : 1};">${DIRS[d].sym}</span>`).join('')}
        </div>
      `;
    }

    renderSide(0, 'W A S D'); renderSide(1, '↑ ↓ ← →');

    function onKey(e) {
      let p = -1, dirIdx = -1;
      DIRS.forEach((d, di) => {
        if (d.k0 === e.code) { p = 0; dirIdx = di; }
        if (d.k1 === e.code) { p = 1; dirIdx = di; }
      });
      if (p === -1) return;
      e.preventDefault();
      if (dirIdx === seq[idxArr[p]]) {
        idxArr[p] += 1;
        api().AudioFX.click();
        if (idxArr[p] >= seq.length) {
          onWin(p, `${names[p]} completed the 6-key combo first!`);
          return;
        }
      } else {
        idxArr[p] = 0;
        api().AudioFX.error();
      }
      renderSide(p, p === 0 ? 'W A S D' : '↑ ↓ ← →');
    }

    window.addEventListener('keydown', onKey);
    splitCleanups.push(() => window.removeEventListener('keydown', onKey));
  }

  // ---------------------------------------------------------
  // Multiplayer Setup Modal UI
  // ---------------------------------------------------------
  function openModal() {
    const modal = $('mp-modal');
    if (modal) modal.classList.add('open');
  }

  function closeModal() {
    const modal = $('mp-modal');
    if (modal) modal.classList.remove('open');
  }

  function init() {
    const btn = $('mp-btn');
    if (btn) btn.addEventListener('click', openModal);

    const closeBtn = $('mp-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const modal = $('mp-modal');
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    }

    // Dynamic player inputs for Hot-Seat
    const countSel = $('hs-pcount');
    function renderNameInputs() {
      const n = Number(countSel.value);
      const wrap = $('hs-names');
      wrap.innerHTML = Array.from({ length: n }, (_, i) => `
        <input type="text" class="pw-input hs-name-in" style="margin:0; padding:8px 10px; font-size:13px;" value="Player ${i + 1}" />
      `).join('');
    }
    if (countSel) {
      countSel.addEventListener('change', renderNameInputs);
      renderNameInputs();
    }

    const hsStart = $('hs-start-btn');
    if (hsStart) {
      hsStart.addEventListener('click', () => {
        const names = [...document.querySelectorAll('.hs-name-in')].map(el => el.value);
        const stages = Number($('hs-stages').value);
        const pool = $('hs-pool').value;
        startHotSeat(names, stages, pool);
      });
    }

    const spStart = $('sp-start-btn');
    if (spStart) {
      spStart.addEventListener('click', () => {
        startSplitScreen($('sp-n1').value, $('sp-n2').value);
      });
    }
  }

  return {
    init,
    isHotSeatActive,
    onHotSeatError,
    onHotSeatStageCleared
  };
})();
