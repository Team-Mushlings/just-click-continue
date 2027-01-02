// =========================================================
// Just Click Continue. — Online Multiplayer (PeerJS WebRTC)
// Zero-backend Room Code Races + Live Sabotage Attacks
// =========================================================
window.OnlineMP = (function () {
  const $ = (id) => document.getElementById(id);
  const api = () => window.GameAPI;
  const PREFIX = 'jcc-milo-v1-';

  const on = {
    active: false,
    inRace: false,
    isHost: false,
    roomCode: '',
    myId: '',
    myName: 'Player',
    peer: null,
    hostConn: null,
    guestConns: new Map(), // peerId -> DataConnection
    players: {},           // peerId -> { id, name, step, errors, finished, timeMs, scoreMs }
    playlist: [],
    stepIdx: 0,
    raceStartTs: 0,
    raceErrors: 0
  };

  function isOnlineActive() { return on.active && on.inRace; }

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  function pickPlaylist(count, poolType) {
    let pool = [];
    if (poolType === 'classic') pool = Array.from({ length: 14 }, (_, i) => i);
    else if (poolType === 'nightmare') pool = Array.from({ length: 20 }, (_, i) => 29 + i);
    else pool = Array.from({ length: 49 }, (_, i) => i);
    return pool.sort(() => Math.random() - 0.5).slice(0, count);
  }

  function setStatus(msg, isErr = false) {
    const el = $('on-status');
    if (!el) return;
    el.textContent = msg;
    el.style.color = isErr ? 'var(--danger)' : 'var(--muted)';
  }

  function cleanupPeer() {
    try { if (on.hostConn) on.hostConn.close(); } catch (_) {}
    on.guestConns.forEach(c => { try { c.close(); } catch (_) {} });
    on.guestConns.clear();
    try { if (on.peer) on.peer.destroy(); } catch (_) {}
    on.peer = null;
    on.hostConn = null;
    on.active = false;
    on.inRace = false;
    on.players = {};
  }

  function broadcast(msg) {
    if (!on.isHost) return;
    on.guestConns.forEach(conn => {
      if (conn.open) conn.send(msg);
    });
  }

  function sendToHost(msg) {
    if (on.hostConn && on.hostConn.open) {
      on.hostConn.send(msg);
    }
  }

  function renderLobby() {
    const lobby = $('on-lobby');
    const setup = $('on-setup');
    if (!lobby || !setup) return;
    setup.style.display = 'none';
    lobby.style.display = 'block';

    $('on-room-code').textContent = on.roomCode;
    const list = Object.values(on.players);
    $('on-plist').innerHTML = list.map(p => `
      <div style="display:flex; justify-content:space-between; padding:6px 10px; background:#fff; border:1px solid var(--border); border-radius:8px; font-size:13px;">
        <strong>${p.name} ${p.id === on.myId ? '(You)' : ''}</strong>
        <span style="color:var(--success); font-weight:700;">Ready</span>
      </div>
    `).join('');

    const startBtn = $('on-start-race');
    if (startBtn) {
      startBtn.style.display = on.isHost ? 'inline-flex' : 'none';
      startBtn.disabled = list.length < 1;
    }
    const waitMsg = $('on-wait-msg');
    if (waitMsg) waitMsg.style.display = on.isHost ? 'none' : 'block';
  }

  function renderLiveBanner() {
    const banner = $('mp-banner');
    if (!banner || !on.inRace) return;
    banner.style.display = 'flex';
    const sorted = Object.values(on.players).sort((a, b) => {
      if (a.finished && !b.finished) return -1;
      if (!a.finished && b.finished) return 1;
      if (a.finished && b.finished) return a.scoreMs - b.scoreMs;
      return b.step - a.step;
    });
    const summary = sorted.map(p => {
      const tag = p.finished ? `🏁${(p.scoreMs / 1000).toFixed(1)}s` : `${p.step}/${on.playlist.length}`;
      return `${p.id === on.myId ? '<strong>' : ''}${p.name}: ${tag}${p.id === on.myId ? '</strong>' : ''}`;
    }).join(' &nbsp;|&nbsp; ');

    banner.innerHTML = `<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">🌐 <strong>${on.roomCode}</strong> • ${summary}</span><button class="btn btn-secondary" id="on-exit-btn" style="padding:4px 10px; font-size:11.5px; flex-shrink:0;">Leave</button>`;
    $('on-exit-btn').addEventListener('click', leaveOnline);
  }

  function showSabotageToast(fromName) {
    const card = $('game-card');
    if (!card) return;
    api().AudioFX.error();
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');

    const pop = document.createElement('div');
    pop.className = 'on-sabotage';
    pop.innerHTML = `
      <div style="font-weight:900; font-size:14px;">😈 SABOTAGE from ${fromName}!</div>
      <div style="font-size:12px; margin:4px 0 8px;">${fromName} cleared a stage and sent you a fake Critical Alert!</div>
      <button class="btn btn-secondary" style="padding:5px 12px; font-size:11.5px;" type="button">Dismiss</button>
    `;
    card.appendChild(pop);
    const dismiss = () => pop.remove();
    pop.querySelector('button').addEventListener('click', dismiss);
    setTimeout(dismiss, 2400);
  }

  function handleMessage(senderId, msg) {
    if (!msg || !msg.type) return;

    if (on.isHost) {
      if (msg.type === 'hello') {
        on.players[senderId] = {
          id: senderId, name: (msg.name || 'Guest').slice(0, 18),
          step: 0, errors: 0, finished: false, timeMs: 0, scoreMs: 0
        };
        broadcast({ type: 'state', players: on.players });
        renderLobby();
      } else if (msg.type === 'progress') {
        if (on.players[senderId]) {
          Object.assign(on.players[senderId], msg.data);
          broadcast({ type: 'state', players: on.players });
          renderLiveBanner();
          if (msg.sabotage) {
            // Forward sabotage to everyone except sender
            showSabotageToast(on.players[senderId].name);
            on.guestConns.forEach((c, pid) => {
              if (pid !== senderId && c.open) c.send({ type: 'sabotage', from: on.players[senderId].name });
            });
          }
          checkAllFinished();
        }
      } else if (msg.type.startsWith('sp_')) {
        handleOnlineSplitMsg(msg);
      } else if (msg.type.startsWith('pt_') && window.OnlineParty) {
        window.OnlineParty.handleMessage(on.myId, true, broadcast, senderId, msg);
      }
    } else {
      // Guest receives messages from host
      if (msg.type === 'state') {
        on.players = msg.players || {};
        if (on.inRace) {
          renderLiveBanner();
          if (on.players[on.myId] && on.players[on.myId].finished) {
            renderOnlinePodium();
          }
        } else if (!sp.active && !(window.OnlineParty && window.OnlineParty.isActive())) {
          renderLobby();
        }
      } else if (msg.type === 'start') {
        beginRace(msg.playlist);
      } else if (msg.type === 'sabotage') {
        showSabotageToast(msg.from || 'Opponent');
      } else if (msg.type.startsWith('sp_')) {
        handleOnlineSplitMsg(msg);
      } else if (msg.type.startsWith('pt_') && window.OnlineParty) {
        window.OnlineParty.handleMessage(on.myId, false, sendToHost, senderId, msg);
      }
    }
  }

  function hostRoom(name) {
    if (typeof window.Peer === 'undefined') {
      setStatus('Online engine (PeerJS) failed to load. Check internet connection.', true);
      return;
    }
    cleanupPeer();
    on.active = true;
    on.isHost = true;
    on.myName = (name || 'Host').trim().slice(0, 18) || 'Host';
    on.roomCode = genCode();
    setStatus('Creating room...');

    const peer = new window.Peer(PREFIX + on.roomCode);
    on.peer = peer;

    peer.on('open', (id) => {
      on.myId = id;
      on.players[id] = { id, name: on.myName, step: 0, errors: 0, finished: false, timeMs: 0, scoreMs: 0 };
      setStatus(`Room ${on.roomCode} ready! Share the code with friends.`);
      renderLobby();
    });

    peer.on('connection', (conn) => {
      on.guestConns.set(conn.peer, conn);
      conn.on('data', (data) => handleMessage(conn.peer, data));
      conn.on('close', () => {
        on.guestConns.delete(conn.peer);
        delete on.players[conn.peer];
        broadcast({ type: 'state', players: on.players });
        if (on.inRace) renderLiveBanner();
        else renderLobby();
      });
    });

    peer.on('error', (err) => {
      setStatus('Connection error: ' + (err.type || err.message), true);
    });
  }

  function joinRoom(name, codeRaw) {
    if (typeof window.Peer === 'undefined') {
      setStatus('Online engine (PeerJS) failed to load. Check internet connection.', true);
      return;
    }
    const code = (codeRaw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 4) {
      setStatus('Enter a valid 4-character room code (e.g. K7P2).', true);
      return;
    }
    cleanupPeer();
    on.active = true;
    on.isHost = false;
    on.myName = (name || 'Guest').trim().slice(0, 18) || 'Guest';
    on.roomCode = code;
    setStatus(`Connecting to room ${code}...`);

    const peer = new window.Peer();
    on.peer = peer;

    peer.on('open', (id) => {
      on.myId = id;
      const conn = peer.connect(PREFIX + code, { reliable: true });
      on.hostConn = conn;
      conn.on('open', () => {
        setStatus(`Connected to room ${code}!`);
        conn.send({ type: 'hello', name: on.myName });
      });
      conn.on('data', (data) => handleMessage(PREFIX + code, data));
      conn.on('close', () => {
        setStatus('Disconnected from host.', true);
        if (on.inRace) leaveOnline();
      });
    });

    peer.on('error', (err) => {
      setStatus(`Could not join room ${code} (${err.type || 'not found'}).`, true);
    });
  }

  function beginRace(playlist) {
    on.playlist = playlist;
    on.inRace = true;
    on.stepIdx = 0;
    on.raceErrors = 0;
    on.raceStartTs = Date.now();
    Object.values(on.players).forEach(p => {
      p.step = 0; p.errors = 0; p.finished = false; p.timeMs = 0; p.scoreMs = 0;
    });

    const modal = $('mp-modal');
    if (modal) modal.classList.remove('open');

    renderLiveBanner();
    api().jumpToStage(on.playlist[0], `🌐 Online Race LIVE! First to finish ${on.playlist.length} stages wins!`, '🚀');
  }

  function syncMyProgress(sabotage = false) {
    const me = on.players[on.myId];
    if (!me) return;
    me.step = on.stepIdx;
    me.errors = on.raceErrors;
    if (on.isHost) {
      broadcast({ type: 'state', players: on.players });
      if (sabotage) broadcast({ type: 'sabotage', from: on.myName });
      renderLiveBanner();
    } else {
      sendToHost({
        type: 'progress',
        sabotage,
        data: { step: me.step, errors: me.errors, finished: me.finished, timeMs: me.timeMs, scoreMs: me.scoreMs }
      });
    }
  }

  function onOnlineError() {
    if (!isOnlineActive()) return;
    on.raceErrors += 1;
    syncMyProgress(false);
  }

  function onOnlineStageCleared() {
    if (!isOnlineActive()) return false;
    on.stepIdx += 1;
    if (on.stepIdx < on.playlist.length) {
      syncMyProgress(true); // Send sabotage pop-up to rivals!
      api().jumpToStage(on.playlist[on.stepIdx], null);
      return true;
    }
    // Finished race!
    const me = on.players[on.myId];
    if (me) {
      me.step = on.playlist.length;
      me.errors = on.raceErrors;
      me.finished = true;
      me.timeMs = Date.now() - on.raceStartTs;
      me.scoreMs = me.timeMs + me.errors * 3000;
    }
    syncMyProgress(false);
    renderOnlinePodium();
    checkAllFinished();
    return true;
  }

  function checkAllFinished() {
    const list = Object.values(on.players);
    if (list.length && list.every(p => p.finished)) {
      renderOnlinePodium();
    }
  }

  function renderOnlinePodium() {
    if (api().clearCurrentStage) api().clearCurrentStage();
    api().AudioFX.win();
    if (api().launchConfetti) api().launchConfetti();

    const sorted = Object.values(on.players).sort((a, b) => {
      if (a.finished && !b.finished) return -1;
      if (!a.finished && b.finished) return 1;
      if (a.finished && b.finished) return a.scoreMs - b.scoreMs;
      return b.step - a.step;
    });
    const medals = ['🥇', '🥈', '🥉', '💀'];

    const root = $('stage-root');
    root.innerHTML = `
      <div>
        <h1 class="stage-title">🌐 Online Race Standings</h1>
        <p class="stage-sub">Room <strong>${on.roomCode}</strong> • +3s penalty per User Error. Standings update live as players finish!</p>
        <div style="display:flex; flex-direction:column; gap:8px; margin:14px 0 20px;">
          ${sorted.map((p, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:11px 14px; border-radius:10px; background:${i === 0 && p.finished ? '#fefce8' : '#f8fafc'}; border:1.5px solid ${i === 0 && p.finished ? '#fde047' : 'var(--border)'}; font-size:13.5px;">
              <span><strong>${medals[i] || '•'} ${p.name} ${p.id === on.myId ? '(You)' : ''}</strong></span>
              <span style="color:var(--muted); font-variant-numeric:tabular-nums;">
                ${p.finished
                  ? `Time ${(p.timeMs / 1000).toFixed(1)}s + ${p.errors} err = <strong style="color:var(--text);">${(p.scoreMs / 1000).toFixed(1)}s</strong>`
                  : `Racing... (${p.step}/${on.playlist.length})`}
              </span>
            </div>
          `).join('')}
        </div>
        <div class="btn-row" style="justify-content:center;">
          ${on.isHost ? '<button class="btn btn-primary" id="on-rematch">Rematch (New Stages)</button>' : ''}
          <button class="btn btn-secondary" id="on-leave-end">Leave Room</button>
        </div>
      </div>
    `;

    const rm = $('on-rematch');
    if (rm) {
      rm.addEventListener('click', () => {
        const pl = pickPlaylist(on.playlist.length, $('on-pool') ? $('on-pool').value : 'mix');
        broadcast({ type: 'start', playlist: pl });
        beginRace(pl);
      });
    }
    $('on-leave-end').addEventListener('click', leaveOnline);
  }

  // ---------------------------------------------------------
  // ONLINE SPLIT-SCREEN 1v1 ENGINE (5 Simultaneous Duels)
  // ---------------------------------------------------------
  const sp = {
    active: false,
    myIdx: 0,
    names: ['Host', 'Guest'],
    scores: [0, 0],
    roundIdx: 0,
    roundEnded: false,
    cleanups: [],
    onRemoteSync: null,
    onRemoteLight: null
  };

  function spClear() {
    sp.cleanups.forEach(fn => fn());
    sp.cleanups = [];
    sp.onRemoteSync = null;
    sp.onRemoteLight = null;
  }

  function spSend(msg) {
    if (on.isHost) broadcast(msg);
    else sendToHost(msg);
  }

  function spShowGarbage(sideIdx, text) {
    const side = $(sideIdx === 0 ? 'sp-p1' : 'sp-p2');
    if (!side) return;
    const g = document.createElement('div');
    g.className = 'sp-garbage';
    g.textContent = text || '⚠️ FAKE POP-UP ATTACK!';
    side.appendChild(g);
    api().AudioFX.error();
    setTimeout(() => g.remove(), 1450);
  }

  function spUpdateHeader(title) {
    $('sp-title').textContent = `🌐 ${title}`;
    $('sp-score').textContent = `${sp.names[0]}  ${sp.scores[0]} — ${sp.scores[1]}  ${sp.names[1]}`;
  }

  function spClaimWin(winnerIdx, reason) {
    if (sp.roundEnded) return;
    if (on.isHost) {
      spFinishRound(winnerIdx, reason);
    } else {
      sp.roundEnded = true;
      spSend({ type: 'sp_claim_win', winnerIdx, reason });
    }
  }

  function spFinishRound(winnerIdx, reason) {
    if (sp.roundEnded && on.isHost) return;
    sp.roundEnded = true;
    spClear();
    sp.scores[winnerIdx] += 1;
    if (on.isHost) {
      broadcast({ type: 'sp_round_win', winnerIdx, reason, scores: sp.scores });
    }
    api().AudioFX.ding();
    spUpdateHeader(`${sp.names[winnerIdx]} wins the round!`);
    $('sp-p1').innerHTML = `<div class="sp-msg">${winnerIdx === 0 ? '🏆 ROUND WIN!' : '💀 DEFEATED'}<div class="sp-sub">${reason}</div></div>`;
    $('sp-p2').innerHTML = `<div class="sp-msg">${winnerIdx === 1 ? '🏆 ROUND WIN!' : '💀 DEFEATED'}<div class="sp-sub">${reason}</div></div>`;

    if (on.isHost) {
      const t = setTimeout(() => {
        sp.roundIdx += 1;
        if (sp.scores[0] >= 3 || sp.scores[1] >= 3 || sp.roundIdx >= 5) {
          broadcast({ type: 'sp_match_over', scores: sp.scores });
          spShowMatchOver();
        } else {
          spLaunchRoundAsHost(sp.roundIdx);
        }
      }, 1750);
      sp.cleanups.push(() => clearTimeout(t));
    }
  }

  function spShowMatchOver() {
    spClear();
    api().AudioFX.win();
    if (api().launchConfetti) api().launchConfetti();
    const champ = sp.scores[0] > sp.scores[1] ? sp.names[0] : (sp.scores[1] > sp.scores[0] ? sp.names[1] : 'TIE!');
    spUpdateHeader(`MATCH OVER — ${champ === 'TIE!' ? 'TIE!' : champ + ' WINS!'}`);
    $('sp-p1').innerHTML = `
      <div class="sp-msg">
        <div style="font-size:44px;">👑</div>
        <div style="font-size:24px; font-weight:900;">${champ === 'TIE!' ? 'Dead Tie!' : champ + ' Wins!'}</div>
        <div class="sp-sub" style="margin:8px 0 16px;">${sp.names[0]} ${sp.scores[0]} — ${sp.scores[1]} ${sp.names[1]}</div>
        <div style="display:flex; gap:10px; justify-content:center;">
          ${on.isHost ? '<button class="btn btn-primary" id="osp-rematch">Rematch!</button>' : '<span class="sp-sub">Waiting for host...</span>'}
          <button class="btn btn-secondary" id="osp-exit">Leave</button>
        </div>
      </div>
    `;
    $('sp-p2').innerHTML = `<div class="sp-msg"><div style="font-size:36px;">🌐</div><div>Online Split-Screen Complete!</div></div>`;
    const rm = $('osp-rematch');
    if (rm) rm.addEventListener('click', () => startOnlineSplitAsHost());
    $('osp-exit').addEventListener('click', spClose);
  }

  function spClose() {
    spClear();
    sp.active = false;
    const ov = $('split-overlay');
    if (ov) ov.classList.remove('open');
  }

  function startOnlineSplitAsHost() {
    const plist = Object.values(on.players);
    if (plist.length < 2) {
      setStatus('Need 1 friend to join room ' + on.roomCode + ' for Split-Screen 1v1!', true);
      return;
    }
    const hostP = on.players[on.myId];
    const guestP = plist.find(p => p.id !== on.myId);
    sp.names = [hostP.name, guestP.name];
    sp.scores = [0, 0];
    sp.roundIdx = 0;
    spLaunchRoundAsHost(0);
  }

  function spLaunchRoundAsHost(roundIdx) {
    const payload = {};
    if (roundIdx === 4) {
      payload.seq = Array.from({ length: 6 }, () => Math.floor(Math.random() * 4));
    }
    broadcast({ type: 'sp_start', names: sp.names, scores: sp.scores, roundIdx, payload });
    spRunRound(0, sp.names, sp.scores, roundIdx, payload);
  }

  function handleOnlineSplitMsg(msg) {
    if (msg.type === 'sp_start') {
      spRunRound(1, msg.names, msg.scores, msg.roundIdx, msg.payload || {});
    } else if (msg.type === 'sp_sync') {
      if (sp.onRemoteSync) sp.onRemoteSync(msg.data);
    } else if (msg.type === 'sp_light') {
      if (sp.onRemoteLight) sp.onRemoteLight(msg.state);
    } else if (msg.type === 'sp_garbage') {
      spShowGarbage(sp.myIdx, msg.text);
    } else if (msg.type === 'sp_claim_win' && on.isHost) {
      spFinishRound(msg.winnerIdx, msg.reason);
    } else if (msg.type === 'sp_round_win' && !on.isHost) {
      sp.scores = msg.scores;
      spFinishRound(msg.winnerIdx, msg.reason);
    } else if (msg.type === 'sp_match_over' && !on.isHost) {
      sp.scores = msg.scores;
      spShowMatchOver();
    }
  }

  function spRunRound(myIdx, names, scores, roundIdx, payload) {
    spClear();
    sp.active = true;
    sp.myIdx = myIdx;
    sp.names = names;
    sp.scores = scores;
    sp.roundIdx = roundIdx;
    sp.roundEnded = false;

    const modal = $('mp-modal');
    if (modal) modal.classList.remove('open');
    $('split-overlay').classList.add('open');
    $('sp-exit').onclick = spClose;

    const titles = [
      'Round 1: Red Light / Green Light Spam',
      'Round 2: Stroop Direction Trap',
      'Round 3: Seesaw Balance Duel',
      'Round 4: Don\'t Touch Anything Standoff',
      'Round 5: Simon Speed Race'
    ];
    spUpdateHeader(titles[roundIdx] || 'Online Duel');

    const runners = [
      spRound_RedGreen,
      spRound_Stroop,
      spRound_Seesaw,
      spRound_DontTouch,
      spRound_Simon
    ];
    runners[roundIdx](payload);
  }

  const youTag = (i) => (i === sp.myIdx ? ' (YOU)' : '');

  // --- Online Split Round 1: Red Light / Green Light ---
  function spRound_RedGreen() {
    let myPct = 0, sent50 = false, light = 'GREEN';
    const draw = (i) => `
      <div class="sp-head">${sp.names[i]}${youTag(i)} <span class="sp-key">${i === sp.myIdx ? 'SPACE / ENTER' : 'LIVE'}</span></div>
      <div class="sp-light" id="org-l-${i}">🟢 GREEN — SPAM!</div>
      <div class="progress-track" style="height:18px; width:100%; margin:14px 0;"><div class="progress-fill" id="org-b-${i}" style="width:0%; transition:width 0.06s;"></div></div>
      <div style="font-size:28px; font-weight:900;" id="org-p-${i}">0%</div>
    `;
    $('sp-p1').innerHTML = draw(0);
    $('sp-p2').innerHTML = draw(1);

    function applyLight(st) {
      light = st;
      for (let i = 0; i < 2; i++) {
        const el = $(`org-l-${i}`);
        if (!el) continue;
        el.className = 'sp-light ' + st.toLowerCase();
        el.textContent = st === 'GREEN' ? '🟢 GREEN — SPAM!' : (st === 'WARN' ? '🟡 STOP SOON!' : '🔴 RED — FREEZE!');
      }
    }

    sp.onRemoteLight = applyLight;
    sp.onRemoteSync = (d) => {
      const opp = 1 - sp.myIdx;
      if ($(`org-b-${opp}`)) {
        $(`org-b-${opp}`).style.width = d.pct + '%';
        $(`org-p-${opp}`).textContent = Math.floor(d.pct) + '%';
      }
    };

    if (on.isHost) {
      let lt = null;
      function cycle() {
        applyLight('GREEN'); broadcast({ type: 'sp_light', state: 'GREEN' });
        lt = setTimeout(() => {
          applyLight('WARN'); broadcast({ type: 'sp_light', state: 'WARN' }); api().AudioFX.dodge();
          lt = setTimeout(() => {
            applyLight('RED'); broadcast({ type: 'sp_light', state: 'RED' }); api().AudioFX.error();
            lt = setTimeout(cycle, 1100);
          }, 700);
        }, 1500 + Math.random() * 900);
      }
      cycle();
      sp.cleanups.push(() => clearTimeout(lt));
    }

    function onKey(e) {
      if (e.code !== 'Space' && e.code !== 'Enter') return;
      e.preventDefault();
      if (light === 'RED') {
        myPct = Math.max(0, myPct - 25);
        api().AudioFX.error();
      } else {
        myPct = Math.min(100, myPct + 6.5);
        api().AudioFX.click();
        if (!sent50 && myPct >= 50) {
          sent50 = true;
          spSend({ type: 'sp_garbage', text: `😈 ${sp.names[sp.myIdx]} sent a FAKE POP-UP!` });
        }
      }
      $(`org-b-${sp.myIdx}`).style.width = myPct + '%';
      $(`org-p-${sp.myIdx}`).textContent = Math.floor(myPct) + '%';
      spSend({ type: 'sp_sync', data: { pct: myPct } });
      if (myPct >= 100) spClaimWin(sp.myIdx, `${sp.names[sp.myIdx]} hit 100% first!`);
    }

    window.addEventListener('keydown', onKey);
    sp.cleanups.push(() => window.removeEventListener('keydown', onKey));
  }

  // --- Online Split Round 2: Stroop Direction Trap ---
  function spRound_Stroop() {
    const DIRS = [
      { name: 'UP', sym: '⬆️', keys: ['KeyW', 'ArrowUp'] },
      { name: 'DOWN', sym: '⬇️', keys: ['KeyS', 'ArrowDown'] },
      { name: 'LEFT', sym: '⬅️', keys: ['KeyA', 'ArrowLeft'] },
      { name: 'RIGHT', sym: '➡️', keys: ['KeyD', 'ArrowRight'] }
    ];
    let myPts = 0, curQ = null;
    const draw = (i) => `
      <div class="sp-head">${sp.names[i]}${youTag(i)} <span class="sp-key">${i === sp.myIdx ? 'WASD / ARROWS' : 'LIVE'}</span></div>
      <div style="font-size:15px; font-weight:800; color:var(--primary);" id="ost-pts-${i}">Score: 0 / 5</div>
      <div style="font-size:12px; font-weight:700; margin-top:10px;" id="ost-rule-${i}">${i === sp.myIdx ? '' : 'Opponent racing...'}</div>
      <div style="font-size:38px; font-weight:900; margin:10px 0;" id="ost-show-${i}">${i === sp.myIdx ? '' : '🧠'}</div>
    `;
    $('sp-p1').innerHTML = draw(0);
    $('sp-p2').innerHTML = draw(1);

    function nextQ() {
      const mode = Math.random() < 0.5 ? 'ARROW' : 'WORD';
      const arrow = DIRS[Math.floor(Math.random() * 4)];
      const others = DIRS.filter(d => d.name !== arrow.name);
      const word = others[Math.floor(Math.random() * others.length)];
      curQ = mode === 'ARROW' ? arrow : word;
      $(`ost-rule-${sp.myIdx}`).innerHTML = mode === 'ARROW'
        ? 'Press the <strong style="color:var(--danger)">ARROW</strong>:'
        : 'Press the <strong style="color:var(--primary)">WORD</strong>:';
      $(`ost-show-${sp.myIdx}`).textContent = `${arrow.sym} ${word.name}`;
    }
    nextQ();

    sp.onRemoteSync = (d) => {
      const opp = 1 - sp.myIdx;
      if ($(`ost-pts-${opp}`)) $(`ost-pts-${opp}`).textContent = `Score: ${d.pts} / 5`;
    };

    function onKey(e) {
      const chosen = DIRS.find(d => d.keys.includes(e.code));
      if (!chosen) return;
      e.preventDefault();
      if (chosen.name === curQ.name) {
        myPts += 1;
        api().AudioFX.click();
        if (myPts === 3) spSend({ type: 'sp_garbage', text: `😈 ${sp.names[sp.myIdx]} sent a DISTRACTION!` });
      } else {
        myPts = Math.max(0, myPts - 1);
        api().AudioFX.error();
      }
      $(`ost-pts-${sp.myIdx}`).textContent = `Score: ${myPts} / 5`;
      spSend({ type: 'sp_sync', data: { pts: myPts } });
      if (myPts >= 5) spClaimWin(sp.myIdx, `${sp.names[sp.myIdx]} hit 5 Stroop hits first!`);
      else nextQ();
    }

    window.addEventListener('keydown', onKey);
    sp.cleanups.push(() => window.removeEventListener('keydown', onKey));
  }

  // --- Online Split Round 3: Seesaw Balance ---
  function spRound_Seesaw() {
    let pos = 50, vel = 0.4, held = 0;
    const draw = (i) => `
      <div class="sp-head">${sp.names[i]}${youTag(i)} <span class="sp-key">${i === sp.myIdx ? 'A/D or ←/→' : 'LIVE'}</span></div>
      <div style="font-size:14px; font-weight:800; color:var(--success);" id="osb-t-${i}">0.0s / 5.0s</div>
      <div style="position:relative; height:52px; width:100%; background:#f1f5f9; border:1.5px solid var(--border); border-radius:10px; margin-top:16px; overflow:hidden;">
        <div style="position:absolute; left:34%; width:32%; top:0; bottom:0; background:rgba(34,197,94,0.22); border-left:2px dashed #16a34a; border-right:2px dashed #16a34a;"></div>
        <div id="osb-b-${i}" style="position:absolute; top:11px; left:calc(50% - 13px); width:26px; height:26px; border-radius:50%; background:${i === 0 ? '#2563eb' : '#db2777'};"></div>
      </div>
    `;
    $('sp-p1').innerHTML = draw(0);
    $('sp-p2').innerHTML = draw(1);

    sp.onRemoteSync = (d) => {
      const opp = 1 - sp.myIdx;
      if ($(`osb-b-${opp}`)) {
        $(`osb-b-${opp}`).style.left = `calc(${d.pos}% - 13px)`;
        $(`osb-t-${opp}`).textContent = `${d.held.toFixed(1)}s / 5.0s`;
      }
    };

    function onKey(e) {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') { e.preventDefault(); vel -= 0.9; }
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') { e.preventDefault(); vel += 0.9; }
    }
    window.addEventListener('keydown', onKey);

    const poke = setInterval(() => { vel += (Math.random() < 0.5 ? -1 : 1) * 0.85; }, 1500);
    let syncStep = 0;
    const tick = setInterval(() => {
      vel += (pos - 50) * 0.009;
      vel *= 0.95;
      pos = Math.max(5, Math.min(95, pos + vel));
      $(`osb-b-${sp.myIdx}`).style.left = `calc(${pos}% - 13px)`;
      if (pos >= 34 && pos <= 66) {
        held += 0.05;
        $(`osb-t-${sp.myIdx}`).textContent = `${held.toFixed(1)}s / 5.0s`;
        if (held >= 5.0) spClaimWin(sp.myIdx, `${sp.names[sp.myIdx]} balanced for 5.0s first!`);
      }
      syncStep += 1;
      if (syncStep % 2 === 0) spSend({ type: 'sp_sync', data: { pos, held } });
    }, 50);

    sp.cleanups.push(() => { clearInterval(poke); clearInterval(tick); window.removeEventListener('keydown', onKey); });
  }

  // --- Online Split Round 4: Don't Touch Anything Standoff ---
  function spRound_DontTouch() {
    let left = 5.5, readyGo = false, grace = true;
    const draw = (i) => `
      <div class="sp-head">${sp.names[i]}${youTag(i)} <span class="sp-key">SPACE / ENTER</span></div>
      <div style="font-size:44px; font-weight:900; color:#0284c7; margin:12px 0;" id="odt-t-${i}">5.5s</div>
      <div style="font-size:13px; font-weight:700;" id="odt-m-${i}">Hands off until GO!!</div>
    `;
    $('sp-p1').innerHTML = draw(0);
    $('sp-p2').innerHTML = draw(1);

    const gT = setTimeout(() => { grace = false; }, 600);
    const tick = setInterval(() => {
      left = Math.max(0, left - 0.1);
      for (let i = 0; i < 2; i++) {
        $(`odt-t-${i}`).textContent = left > 0 ? left.toFixed(1) + 's' : 'GO!!';
        if (left <= 3.2 && left > 2.0) $(`odt-m-${i}`).innerHTML = '<span style="color:var(--danger)">⚠️ PRESS NOW TO INSTANT WIN!!</span>';
        if (left <= 0) {
          readyGo = true;
          $(`odt-t-${i}`).style.color = 'var(--success)';
          $(`odt-m-${i}`).textContent = 'PRESS NOW!!';
        }
      }
      if (left <= 0) { clearInterval(tick); api().AudioFX.ding(); }
    }, 100);

    function onKey(e) {
      if (grace || (e.code !== 'Space' && e.code !== 'Enter')) return;
      e.preventDefault();
      if (readyGo) spClaimWin(sp.myIdx, `${sp.names[sp.myIdx]} won the quick-draw!`);
      else spClaimWin(1 - sp.myIdx, `${sp.names[sp.myIdx]} flinched early!`);
    }

    window.addEventListener('keydown', onKey);
    sp.cleanups.push(() => { clearTimeout(gT); clearInterval(tick); window.removeEventListener('keydown', onKey); });
  }

  // --- Online Split Round 5: Simon Speed Race ---
  function spRound_Simon(payload) {
    const DIRS = [
      { sym: '⬆️', keys: ['KeyW', 'ArrowUp'] },
      { sym: '⬇️', keys: ['KeyS', 'ArrowDown'] },
      { sym: '⬅️', keys: ['KeyA', 'ArrowLeft'] },
      { sym: '➡️', keys: ['KeyD', 'ArrowRight'] }
    ];
    const seq = payload.seq || [0, 1, 2, 3, 0, 1];
    const progress = [0, 0];

    function renderSide(i) {
      const side = $(i === 0 ? 'sp-p1' : 'sp-p2');
      side.innerHTML = `
        <div class="sp-head">${sp.names[i]}${youTag(i)} <span class="sp-key">${i === sp.myIdx ? 'WASD / ARROWS' : 'LIVE'}</span></div>
        <div style="font-size:12px; color:var(--muted); margin-bottom:10px;">Type the 6-key combo in order!</div>
        <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap; font-size:26px;">
          ${seq.map((d, k) => `<span style="padding:4px 8px; border-radius:8px; background:${k < progress[i] ? '#dcfce7' : '#f1f5f9'}; opacity:${k < progress[i] ? 0.5 : 1};">${DIRS[d].sym}</span>`).join('')}
        </div>
      `;
    }
    renderSide(0); renderSide(1);

    sp.onRemoteSync = (d) => {
      const opp = 1 - sp.myIdx;
      progress[opp] = d.step;
      renderSide(opp);
    };

    function onKey(e) {
      const dirIdx = DIRS.findIndex(d => d.keys.includes(e.code));
      if (dirIdx === -1) return;
      e.preventDefault();
      if (dirIdx === seq[progress[sp.myIdx]]) {
        progress[sp.myIdx] += 1;
        api().AudioFX.click();
      } else {
        progress[sp.myIdx] = 0;
        api().AudioFX.error();
      }
      renderSide(sp.myIdx);
      spSend({ type: 'sp_sync', data: { step: progress[sp.myIdx] } });
      if (progress[sp.myIdx] >= seq.length) {
        spClaimWin(sp.myIdx, `${sp.names[sp.myIdx]} finished the 6-key combo first!`);
      }
    }

    window.addEventListener('keydown', onKey);
    sp.cleanups.push(() => window.removeEventListener('keydown', onKey));
  }

  function leaveOnline() {
    spClose();
    if (window.OnlineParty) window.OnlineParty.stopAll();
    cleanupPeer();
    const banner = $('mp-banner');
    if (banner) banner.style.display = 'none';
    const setup = $('on-setup');
    const lobby = $('on-lobby');
    if (setup) setup.style.display = 'block';
    if (lobby) lobby.style.display = 'none';
    setStatus('');
    api().jumpToStage(0, 'Left online room. Back to solo!', '🙂');
  }

  function init() {
    // Clean Local | Online tab switcher inside #mp-modal
    const tabLocal = $('mp-tab-local');
    const tabOnline = $('mp-tab-online');
    const paneLocal = $('mp-pane-local');
    const paneOnline = $('mp-pane-online');

    function setTab(which) {
      const isLoc = which === 'local';
      tabLocal.classList.toggle('active', isLoc);
      tabOnline.classList.toggle('active', !isLoc);
      paneLocal.style.display = isLoc ? 'block' : 'none';
      paneOnline.style.display = isLoc ? 'none' : 'block';
    }

    if (tabLocal && tabOnline) {
      tabLocal.addEventListener('click', () => setTab('local'));
      tabOnline.addEventListener('click', () => setTab('online'));
    }

    const hostBtn = $('on-host-btn');
    if (hostBtn) {
      hostBtn.addEventListener('click', () => hostRoom($('on-name').value));
    }

    const joinBtn = $('on-join-btn');
    if (joinBtn) {
      joinBtn.addEventListener('click', () => joinRoom($('on-name').value, $('on-join-code').value));
    }

    const copyBtn = $('on-copy-code');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(on.roomCode).then(() => {
          copyBtn.textContent = '✅ Copied!';
          setTimeout(() => { copyBtn.textContent = '📋 Copy Code'; }, 1600);
        }).catch(() => {});
      });
    }

    const startRaceBtn = $('on-start-race');
    if (startRaceBtn) {
      startRaceBtn.addEventListener('click', () => {
        if (!on.isHost) return;
        const mode = $('on-mode') ? $('on-mode').value : 'race';
        if (mode === 'party' && window.OnlineParty) {
          window.OnlineParty.startAsHost(on.myId, on.roomCode, on.players, Number($('on-stages').value), broadcast);
        } else if (mode === 'split') {
          startOnlineSplitAsHost();
        } else {
          const count = Number($('on-stages').value);
          const pool = $('on-pool').value;
          const pl = pickPlaylist(count, pool);
          broadcast({ type: 'start', playlist: pl });
          beginRace(pl);
        }
      });
    }

    const cancelBtn = $('on-cancel-lobby');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', leaveOnline);
    }
  }

  return {
    init,
    leave: leaveOnline,
    isOnlineActive,
    onOnlineError,
    onOnlineStageCleared
  };
})();
