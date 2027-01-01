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
        } else {
          renderLobby();
        }
      } else if (msg.type === 'start') {
        beginRace(msg.playlist);
      } else if (msg.type === 'sabotage') {
        showSabotageToast(msg.from || 'Opponent');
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

  function leaveOnline() {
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
        const count = Number($('on-stages').value);
        const pool = $('on-pool').value;
        const pl = pickPlaylist(count, pool);
        broadcast({ type: 'start', playlist: pl });
        beginRace(pl);
      });
    }

    const cancelBtn = $('on-cancel-lobby');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', leaveOnline);
    }
  }

  return {
    init,
    isOnlineActive,
    onOnlineError,
    onOnlineStageCleared
  };
})();
