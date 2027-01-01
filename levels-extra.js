// =========================================================
// Just Click Continue. — 30 Extra Progressively Harder Levels
// Stages 20–49 (inserted before Stage 50 Grand Finale)
// =========================================================
window.EXTRA_LEVELS = (function () {
  // Helpers injected at runtime via window.GameAPI
  const api = () => window.GameAPI;
  const $ = (id) => document.getElementById(id);

  const EXTRA_META = [
    // Tier: Dark Patterns (20–24)
    { label: 'Step 20 of 9 • 99.9991%', pct: 99.9991, tier: 'Dark Patterns', cls: 't-psych',
      hint: "On step 1 click the tiny grey link. On step 2 read the double-negative carefully: leave it UNCHECKED to unsubscribe!" },
    { label: 'Step 21 of 9 • 99.9992%', pct: 99.9992, tier: 'Dark Patterns', cls: 't-psych',
      hint: "Hold the SHIFT key to freeze the shy checkbox in place—or use Tab + Space!" },
    { label: 'Step 22 of 9 • 99.9993%', pct: 99.9993, tier: 'Dark Patterns', cls: 't-psych',
      hint: "Milo will call ANY age a lie. Click 'Prefer not to say' twice (it dodges once, then works)." },
    { label: 'Step 23 of 9 • 99.9994%', pct: 99.9994, tier: 'Dark Patterns', cls: 't-psych',
      hint: "The on-screen keyboard shuffles after every letter. Take a second to spot the next letter of HELLO." },
    { label: 'Step 24 of 9 • 99.9995%', pct: 99.9995, tier: 'Dark Patterns', cls: 't-psych',
      hint: "Wait through the fake-out jump back to 2.0s—click GO when it actually flashes 0.0s NOW!" },

    // Tier: Gaslight Pro (25–29)
    { label: 'Step 25 of 9 • 99.9996%', pct: 99.9996, tier: 'Gaslight Pro', cls: 't-psych',
      hint: "Ignore whatever color Milo shouts in chat! Only repeat the 4 colors that actually flashed." },
    { label: 'Step 26 of 9 • 99.99965%', pct: 99.99965, tier: 'Gaslight Pro', cls: 't-psych',
      hint: "Scan quickly for the single upside-down 🙃 before the grid shuffles every 3.5 seconds." },
    { label: 'Step 27 of 9 • 99.9997%', pct: 99.9997, tier: 'Gaslight Pro', cls: 't-unhinged',
      hint: "Click Drop, then catch the falling button mid-air 3 times before it hits the floor!" },
    { label: 'Step 28 of 9 • 99.99975%', pct: 99.99975, tier: 'Gaslight Pro', cls: 't-unhinged',
      hint: "Scroll all the way to the bottom first—that unlocks the real button back at the VERY TOP!" },
    { label: 'Step 29 of 9 • 99.9998%', pct: 99.9998, tier: 'Gaslight Pro', cls: 't-unhinged',
      hint: "Check every single character carefully: capital X, 9, #, lowercase k, capital P, 2 (X9#kP2)." },

    // Tier: Precision Pain (30–34)
    { label: 'Step 30 of 9 • 99.99982%', pct: 99.99982, tier: 'Precision', cls: 't-unhinged',
      hint: "Click STOP when the moving bar is inside the green zone 3 times in a row." },
    { label: 'Step 31 of 9 • 99.99984%', pct: 99.99984, tier: 'Precision', cls: 't-unhinged',
      hint: "Click the blue button 5 times as it teleports—never click the red decoy!" },
    { label: 'Step 32 of 9 • 99.99986%', pct: 99.99986, tier: 'Precision', cls: 't-unhinged',
      hint: "Tap Left/Right buttons (or Arrow keys) to keep the ball inside the green center zone for 6 seconds." },
    { label: 'Step 33 of 9 • 99.99988%', pct: 99.99988, tier: 'Precision', cls: 't-unhinged',
      hint: "Type 'milo is totally fair' faster than Milo deletes the last letter every 2.2 seconds!" },
    { label: 'Step 34 of 9 • 99.9999%', pct: 99.9999, tier: 'Precision', cls: 't-unhinged',
      hint: "Click inside the glowing circle to start, then keep your mouse inside it as it drifts and shrinks for 7 seconds." },

    // Tier: Unhinged UI (35–39)
    { label: 'Step 35 of 9 • 99.99991%', pct: 99.99991, tier: 'Unhinged', cls: 't-unhinged',
      hint: "The inputs are cross-wired! Watch which box your typing actually lands in and fill each with its target word." },
    { label: 'Step 36 of 9 • 99.99992%', pct: 99.99992, tier: 'Unhinged', cls: 't-unhinged',
      hint: "Click all 8 switches OFF and hit Save before the 9-second auto-accept timer expires!" },
    { label: 'Step 37 of 9 • 99.99993%', pct: 99.99993, tier: 'Unhinged', cls: 't-unhinged',
      hint: "Click 5 times—wait 0.45s for your lagged click to register before chasing the new spot." },
    { label: 'Step 38 of 9 • 99.99994%', pct: 99.99994, tier: 'Unhinged', cls: 't-unhinged',
      hint: "Each switch adds a secret power of 2 (1, 2, 4, 8). Toggle them to see their values and hit exactly 13!" },
    { label: 'Step 39 of 9 • 99.99995%', pct: 99.99995, tier: 'Unhinged', cls: 't-unhinged',
      hint: "Drag the blue cube to the Drop Zone—it dodges twice, then stays put on the 3rd attempt!" },

    // Tier: Nightmare Mode (40–44)
    { label: 'Step 40 of 9 • 99.99996%', pct: 99.99996, tier: 'Nightmare', cls: 't-nightmare',
      hint: "Click START, wait for each red laser beam to blink OFF, and dash across to GOAL!" },
    { label: 'Step 41 of 9 • 99.999965%', pct: 99.999965, tier: 'Nightmare', cls: 't-nightmare',
      hint: "Answer 5 quick math equations in a row before the 3-second timer runs out. Ignore Milo's distractions!" },
    { label: 'Step 42 of 9 • 99.99997%', pct: 99.99997, tier: 'Nightmare', cls: 't-nightmare',
      hint: "Your cursor is 180° inverted! Move slowly through the 2 turns from START to GOAL without touching red." },
    { label: 'Step 43 of 9 • 99.999975%', pct: 99.999975, tier: 'Nightmare', cls: 't-nightmare',
      hint: "Click 😈 Milo 7 times, and NEVER click 😇 Innocent User!" },
    { label: 'Step 44 of 9 • 99.99998%', pct: 99.99998, tier: 'Nightmare', cls: 't-nightmare',
      hint: "Memorize all 4 🔥 positions during the 2.2-second preview, then click all 4 without a mistake!" },

    // Tier: Omega Chaos (45–49)
    { label: 'Step 45 of 9 • 99.999985%', pct: 99.999985, tier: 'Omega Chaos', cls: 't-nightmare',
      hint: "Keep tapping ⚡ CHARGE so the battery never hits 0% while answering 3 Stroop color prompts!" },
    { label: 'Step 46 of 9 • 99.99999%', pct: 99.99999, tier: 'Omega Chaos', cls: 't-nightmare',
      hint: "Click START, then dodge the bouncing red ERROR orbs with your cursor for 8 seconds!" },
    { label: 'Step 47 of 9 • 99.999993%', pct: 99.999993, tier: 'Omega Chaos', cls: 't-boss',
      hint: "Click the teleporting GREEN button 8 times—NEVER click when it flashes RED!" },
    { label: 'Step 48 of 9 • 99.999996%', pct: 99.999996, tier: 'Omega Chaos', cls: 't-boss',
      hint: "Click 1 through 12 in order within 14 seconds. Expect a shuffle right after 6!" },
    { label: 'Step 49 • OMEGA BOSS • 99.999999%', pct: 99.999999, tier: 'Omega Boss', cls: 't-boss',
      hint: "Spam STOP MILO on GREEN, stop on RED, close shield pop-ups, and only click 'STOP MILO' (not 'HELP MILO') after 60%!" }
  ];

  // ---------------------------------------------------------
  // STAGE 20: Unsubscribe Nightmare
  // ---------------------------------------------------------
  function stage20_Unsubscribe(root) {
    let step = 1;
    function draw() {
      if (step === 1) {
        root.innerHTML = `
          <div>
            <h1 class="stage-title">Wait! Are You Sure You Want to Leave?</h1>
            <p class="stage-sub">You'll lose access to 0 exclusive perks and Milo's daily passive-aggressive check-ins.</p>
            <div style="display:flex; flex-direction:column; align-items:center; gap:18px; margin-top:24px;">
              <button class="btn btn-success" id="u-keep" style="padding:18px 36px; font-size:18px;">💚 YES, KEEP MY SUBSCRIPTION!</button>
              <button class="dl-real" id="u-go" style="font-size:11px;">no thanks, I hate joy — proceed to unsubscribe</button>
            </div>
          </div>
        `;
        $('u-keep').addEventListener('click', () => api().recordError("Yay! You stayed! Wait—you wanted to leave?", '🥳'));
        $('u-go').addEventListener('click', () => {
          api().AudioFX.click();
          step = 2;
          api().setMilo("Fine. Just confirm one tiny checkbox.", '😒');
          draw();
        });
      } else {
        root.innerHTML = `
          <div>
            <h1 class="stage-title">Final Unsubscribe Confirmation</h1>
            <p class="stage-sub">Read the wording very carefully before confirming.</p>
            <label class="tos-check-wrap" style="margin:18px 0;">
              <input type="checkbox" id="u-cb" checked />
              <span>Check this box if you do <strong>NOT</strong> want to <strong>STOP</strong> remaining subscribed</span>
            </label>
            <div class="btn-row">
              <button class="btn btn-primary" id="u-confirm">Confirm Choice</button>
            </div>
          </div>
        `;
        $('u-confirm').addEventListener('click', () => {
          if ($('u-cb').checked) {
            api().recordError("You checked 'do NOT want to STOP remaining subscribed'! That means STAY!", '😈');
          } else {
            api().nextStage("Ugh, you survived the double negative. Unsubscribed.", '📧');
          }
        });
      }
    }
    draw();
  }

  // ---------------------------------------------------------
  // STAGE 21: The Shy Checkbox (Hold Shift or Tab+Space)
  // ---------------------------------------------------------
  function stage21_ShyCheckbox(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Check the Shy Box</h1>
        <p class="stage-sub">Simply check the box below. Careful—it gets spooked by fast mouse movements. <em>(Psst: try sneaking with <strong>Shift</strong>!)</em></p>
        <div class="arena" id="shy-arena">
          <label id="shy-wrap" style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); display:flex; align-items:center; gap:8px; background:#fff; padding:10px 14px; border:1.5px solid #cbd5e1; border-radius:10px; cursor:pointer; font-weight:700; transition:left 0.14s ease, top 0.14s ease;">
            <input type="checkbox" id="shy-cb" style="width:20px; height:20px;" />
            <span>I am calm</span>
          </label>
        </div>
      </div>
    `;

    const arena = $('shy-arena');
    const wrap = $('shy-wrap');
    const cb = $('shy-cb');
    let shiftDown = false;
    let dodges = 0;

    const onDown = (e) => { if (e.key === 'Shift') shiftDown = true; };
    const onUp = (e) => { if (e.key === 'Shift') shiftDown = false; };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);

    wrap.addEventListener('mouseenter', () => {
      if (shiftDown) {
        api().setMilo("Shhh... it didn't notice you!", '🤫');
        return;
      }
      dodges += 1;
      api().AudioFX.dodge();
      const pad = 16;
      const mx = Math.max(pad, arena.clientWidth - wrap.offsetWidth - pad);
      const my = Math.max(pad, arena.clientHeight - wrap.offsetHeight - pad);
      wrap.style.transform = 'none';
      wrap.style.left = (pad + Math.random() * (mx - pad)) + 'px';
      wrap.style.top = (pad + Math.random() * (my - pad)) + 'px';
      if (dodges === 2) api().setMilo("You spooked it! Hold Shift while approaching.", '🦌');
    });

    cb.addEventListener('change', () => {
      if (cb.checked) {
        api().nextStage("Stealth 100. You tamed the wild checkbox.", '🥷');
      }
    });

    api().setCleanup(() => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    });
  }

  // ---------------------------------------------------------
  // STAGE 22: Lie Detector Age Slider
  // ---------------------------------------------------------
  function stage22_LieDetector(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Age Verification (No Lying!)</h1>
        <p class="stage-sub">Select your <strong>100% honest</strong> age below. Our AI Lie Detector is watching.</p>
        <div class="vol-display" style="margin:12px 0;">
          <span class="vol-num" id="age-num" style="cursor:default;">25</span>
        </div>
        <input type="range" min="1" max="120" value="25" class="cursed-slider" id="age-slider" />
        <div class="btn-row" style="margin-top:20px; justify-content:space-between;">
          <button class="btn btn-secondary" id="age-skip" style="font-size:12.5px;">Prefer not to say</button>
          <button class="btn btn-primary" id="age-submit">Verify Age</button>
        </div>
      </div>
    `;

    let skipDodged = false;
    $('age-slider').addEventListener('input', (e) => {
      $('age-num').textContent = e.target.value;
    });

    $('age-submit').addEventListener('click', () => {
      const a = Number($('age-slider').value);
      const roasts = [
        `${a}? Yeah right. Nice try, liar.`,
        `Nobody who clicks like that is ${a}.`,
        `Lie Detector says 99.8% chance you are NOT ${a}.`,
        `Sure, you're "${a}". And I'm a helpful assistant.`
      ];
      api().recordError(roasts[Math.floor(Math.random() * roasts.length)], '🕵️');
    });

    $('age-skip').addEventListener('click', () => {
      if (!skipDodged) {
        skipDodged = true;
        api().AudioFX.dodge();
        $('age-skip').style.transform = 'translateX(40px)';
        api().setMilo("Hiding your age? Suspicious... click it again if you insist.", '🤨');
      } else {
        api().nextStage("Privacy respected. (We already guessed anyway.)", '🔒');
      }
    });
  }

  // ---------------------------------------------------------
  // STAGE 23: Shuffling On-Screen Keyboard
  // ---------------------------------------------------------
  function stage23_ShuffledKeyboard(root) {
    const TARGET = 'HELLO';
    const LETTERS = ['H', 'E', 'L', 'O', 'A', 'R', 'T', 'S', 'M', 'I', 'N', 'P'];
    let typed = '';

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Type: <span style="color:var(--primary); letter-spacing:0.12em;">${TARGET}</span></h1>
        <p class="stage-sub">Physical keyboards are disabled for "security." Use our totally stable keypad below.</p>
        <div style="text-align:center; font-size:28px; font-weight:900; letter-spacing:0.2em; padding:10px; background:#f8fafc; border:1.5px solid var(--border); border-radius:10px; margin-bottom:14px; min-height:54px;" id="sk-out"></div>
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px;" id="sk-grid"></div>
      </div>
    `;

    function renderKeys() {
      const grid = $('sk-grid');
      grid.innerHTML = '';
      const shuf = [...LETTERS].sort(() => Math.random() - 0.5);
      shuf.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'btn btn-secondary';
        b.style.padding = '12px';
        b.style.fontSize = '16px';
        b.textContent = ch;
        b.addEventListener('click', () => {
          const expected = TARGET[typed.length];
          if (ch === expected) {
            typed += ch;
            $('sk-out').textContent = typed;
            api().AudioFX.click();
            if (typed === TARGET) {
              api().nextStage("HELLO to you too! That keypad is patented.", '⌨️');
            } else {
              renderKeys();
            }
          } else {
            typed = '';
            $('sk-out').textContent = '';
            api().recordError(`You clicked "${ch}" instead of "${expected}"! Wiped!`, '😈');
            renderKeys();
          }
        });
        grid.appendChild(b);
      });
    }
    renderKeys();
  }

  // ---------------------------------------------------------
  // STAGE 24: The Lying Countdown
  // ---------------------------------------------------------
  function stage24_LyingCountdown(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Click GO at Exactly 0.0s!</h1>
        <p class="stage-sub">Wait for the countdown to reach <strong>0.0s (NOW!)</strong>, then click the button immediately.</p>
        <div style="text-align:center; padding:18px 0;">
          <div style="font-size:60px; font-weight:900; font-variant-numeric:tabular-nums; color:var(--primary);" id="lc-num">3.0s</div>
          <button class="btn btn-primary" id="lc-btn" style="margin-top:16px; min-width:180px; padding:14px 28px; font-size:17px;">GO!</button>
        </div>
      </div>
    `;

    let t = 3.0;
    let faked = false;
    let windowOpen = false;
    let done = false;

    const tick = setInterval(() => {
      if (done) return;
      if (!windowOpen) {
        t = Math.max(0, t - 0.1);
        if (!faked && t <= 0.35) {
          faked = true;
          t = 2.1;
          api().AudioFX.dodge();
          api().setMilo("Psych! Not yet!", '😈');
        }
        if (t <= 0.01) {
          windowOpen = true;
          $('lc-num').textContent = '0.0s — NOW!';
          $('lc-num').style.color = 'var(--success)';
          api().AudioFX.ding();
          setTimeout(() => {
            if (!done && windowOpen) {
              windowOpen = false;
              t = 2.5;
              $('lc-num').style.color = 'var(--primary)';
              api().recordError("Too slow! You missed the 0.0s window!", '🐌');
            }
          }, 950);
        } else {
          $('lc-num').textContent = t.toFixed(1) + 's';
        }
      }
    }, 100);

    $('lc-btn').addEventListener('click', () => {
      if (done) return;
      if (windowOpen) {
        done = true;
        clearInterval(tick);
        api().nextStage("Frame-perfect! You didn't fall for the fake-out.", '⏱️');
      } else {
        t = 3.0;
        faked = false;
        api().recordError("Early! That wasn't 0.0s!", '🤦');
      }
    });

    api().setCleanup(() => clearInterval(tick));
  }

  // ---------------------------------------------------------
  // STAGE 25: Simon Lies
  // ---------------------------------------------------------
  function stage25_SimonLies(root) {
    const PADS = [
      { id: 0, name: 'RED', color: '#ef4444' },
      { id: 1, name: 'BLUE', color: '#3b82f6' },
      { id: 2, name: 'GREEN', color: '#22c55e' },
      { id: 3, name: 'YELLOW', color: '#eab308' }
    ];
    const seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4));
    let inputIdx = 0;
    let playing = true;
    let timers = [];

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Simon Says (Ignore Milo!)</h1>
        <p class="stage-sub">Watch the 4-color sequence and repeat it. Milo will try to gaslight you.</p>
        <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:12px; max-width:340px; margin:16px auto;">
          ${PADS.map(p => `
            <button id="sim-${p.id}" type="button" style="height:78px; border-radius:12px; border:3px solid rgba(0,0,0,0.08); background:${p.color}; opacity:0.55; color:#fff; font-weight:900; font-size:16px; cursor:pointer; transition:opacity 0.12s, transform 0.12s;">
              ${p.name}
            </button>
          `).join('')}
        </div>
        <div style="text-align:center;">
          <button class="btn btn-secondary" id="sim-replay" style="font-size:12px; padding:6px 12px;">Replay Flash</button>
        </div>
      </div>
    `;

    function flash(id) {
      const el = $(`sim-${id}`);
      if (!el) return;
      el.style.opacity = '1';
      el.style.transform = 'scale(1.06)';
      api().AudioFX.click();
      timers.push(setTimeout(() => {
        el.style.opacity = '0.55';
        el.style.transform = 'scale(1)';
      }, 360));
    }

    function playSeq() {
      playing = true;
      inputIdx = 0;
      api().setMilo("Watch closely...", '👀');
      seq.forEach((padId, idx) => {
        timers.push(setTimeout(() => flash(padId), 500 + idx * 600));
      });
      timers.push(setTimeout(() => {
        playing = false;
        const wrong = PADS[(seq[0] + 1) % 4].name;
        api().setMilo(`Your turn! Pretty sure the first one was ${wrong}. Definitely ${wrong}.`, '😈');
      }, 500 + seq.length * 600));
    }

    PADS.forEach(p => {
      $(`sim-${p.id}`).addEventListener('click', () => {
        if (playing) return;
        flash(p.id);
        if (p.id === seq[inputIdx]) {
          inputIdx += 1;
          if (inputIdx === 2) {
            const lie = PADS[(seq[2] + 2) % 4].name;
            api().setMilo(`Next one is 100% ${lie}! Trust me!`, '😇');
          }
          if (inputIdx >= seq.length) {
            api().nextStage("You didn't listen to a word I said. Smart.", '🙉');
          }
        } else {
          api().recordError("Wrong color! Did you actually trust me?!", '😂');
          playSeq();
        }
      });
    });

    $('sim-replay').addEventListener('click', () => { if (!playing) playSeq(); });
    playSeq();
    api().setCleanup(() => timers.forEach(clearTimeout));
  }

  // ---------------------------------------------------------
  // STAGE 26: Find the Odd Emoji (Shuffling 5x5)
  // ---------------------------------------------------------
  function stage26_OddEmoji(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Spot the Impostor</h1>
        <p class="stage-sub">Click the ONE upside-down <strong>🙃</strong> before the grid shuffles every 3.5 seconds!</p>
        <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:8px; max-width:320px; margin:10px auto;" id="em-grid"></div>
      </div>
    `;

    function draw() {
      const grid = $('em-grid');
      if (!grid) return;
      grid.innerHTML = '';
      const odd = Math.floor(Math.random() * 25);
      for (let i = 0; i < 25; i++) {
        const b = document.createElement('button');
        b.className = 'btn btn-secondary';
        b.style.cssText = 'padding:8px; font-size:22px;';
        b.textContent = i === odd ? '🙃' : '🙂';
        b.addEventListener('click', () => {
          if (i === odd) {
            clearInterval(shufInt);
            api().nextStage("Eagle eyes! Impostor ejected.", '👁️');
          } else {
            api().recordError("That's a completely normal 🙂. Are you squinting?", '😏');
            draw();
          }
        });
        grid.appendChild(b);
      }
    }

    draw();
    const shufInt = setInterval(() => {
      api().AudioFX.dodge();
      draw();
    }, 3500);
    api().setCleanup(() => clearInterval(shufInt));
  }

  // ---------------------------------------------------------
  // STAGE 27: Gravity Button Catch (Catch 3 times)
  // ---------------------------------------------------------
  function stage27_GravityCatch(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Catch the Falling Button <span id="gr-cnt" style="color:var(--primary); font-size:18px;">(0 / 3)</span></h1>
        <p class="stage-sub">Click <strong>DROP</strong>, then click the blue button mid-air before it hits the floor! Gets faster each catch.</p>
        <div class="arena" id="gr-arena" style="height:220px;">
          <button class="btn btn-secondary" id="gr-drop" style="position:absolute; left:50%; top:12px; transform:translateX(-50%);">⬇ DROP BUTTON</button>
          <button class="btn btn-primary" id="gr-btn" style="position:absolute; display:none; padding:10px 18px;">CATCH ME!</button>
        </div>
      </div>
    `;

    const arena = $('gr-arena');
    const dropBtn = $('gr-drop');
    const catchBtn = $('gr-btn');
    let catches = 0;
    let y = 10, vy = 0, falling = false, raf = null;

    function launch() {
      falling = true;
      dropBtn.style.display = 'none';
      catchBtn.style.display = 'inline-flex';
      const x = 20 + Math.random() * Math.max(40, arena.clientWidth - 160);
      y = 8;
      vy = 1.6 + catches * 1.1;
      catchBtn.style.left = x + 'px';
      catchBtn.style.top = y + 'px';
      step();
    }

    function step() {
      if (!falling) return;
      vy += 0.14 + catches * 0.06;
      y += vy;
      catchBtn.style.top = y + 'px';
      if (y > arena.clientHeight - 40) {
        falling = false;
        catchBtn.style.display = 'none';
        dropBtn.style.display = 'inline-flex';
        api().recordError("SPLAT! Butterfingers. Try dropping it again.", '🍳');
        return;
      }
      raf = requestAnimationFrame(step);
    }

    dropBtn.addEventListener('click', () => { api().AudioFX.click(); launch(); });
    catchBtn.addEventListener('click', () => {
      if (!falling) return;
      falling = false;
      cancelAnimationFrame(raf);
      catches += 1;
      api().AudioFX.ding();
      $('gr-cnt').textContent = `(${catches} / 3)`;
      if (catches >= 3) {
        api().nextStage("Cat-like reflexes! Gravity defeated.", '🐈');
      } else {
        catchBtn.style.display = 'none';
        dropBtn.style.display = 'inline-flex';
        api().setMilo(`Nice catch! Turning gravity up to ${catches + 1}x.`, '😈');
      }
    });

    api().setCleanup(() => cancelAnimationFrame(raf));
  }

  // ---------------------------------------------------------
  // STAGE 28: Scrollbar Labyrinth (Bottom unlocks Top!)
  // ---------------------------------------------------------
  function stage28_ScrollLabyrinth(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Locate the Continue Button</h1>
        <p class="stage-sub">We tucked the Continue button inside this sleek document. Scroll down to find it!</p>
        <div class="tos-box" id="sl-box" style="height:210px;">
          <div id="sl-top-slot" style="margin-bottom:16px; text-align:center; color:var(--muted); font-style:italic;">↓ Keep scrolling down... ↓</div>
          ${Array.from({ length: 18 }, (_, i) => `<p>Paragraph ${i + 1}: Definitely not here. Keep scrolling! ${i === 8 ? 'Ooh, getting warmer...' : ''}${i === 14 ? 'Almost at the bottom!' : ''}</p>`).join('')}
          <div id="sl-bottom" style="padding:14px; background:#fef2f2; border:1px solid #fecaca; border-radius:8px; text-align:center; font-weight:700; color:#991b1b;">
            Psych! We just moved the Continue button to the VERY TOP. Scroll back up! ⬆️
          </div>
        </div>
      </div>
    `;

    const box = $('sl-box');
    let unlocked = false;

    box.addEventListener('scroll', () => {
      if (!unlocked && box.scrollTop + box.clientHeight >= box.scrollHeight - 10) {
        unlocked = true;
        api().AudioFX.dodge();
        api().setMilo("Haha! Made you scroll all the way down. Now scroll back up!", '😂');
        $('sl-top-slot').innerHTML = `<button class="btn btn-success" id="sl-win">Here I Am! Continue →</button>`;
        $('sl-win').addEventListener('click', () => {
          api().nextStage("Great scroll-wheel cardio today.", '🏃');
        });
      }
    });
  }

  // ---------------------------------------------------------
  // STAGE 29: Password Lookalike Roulette
  // ---------------------------------------------------------
  function stage29_Lookalike(root) {
    const TARGET = 'X9#kP2';
    const OPTS = ['X9#kP2', 'X9#kp2', 'X9#kP3', 'X8#kP2', 'X9$kP2', 'X9#kPZ'];

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Click Exact Match: <span class="target-phrase">${TARGET}</span></h1>
        <p class="stage-sub">Select the 100% exact case-sensitive match before the buttons shuffle every 2.6 seconds!</p>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-top:20px;" id="lk-grid"></div>
      </div>
    `;

    function draw() {
      const g = $('lk-grid');
      if (!g) return;
      g.innerHTML = '';
      [...OPTS].sort(() => Math.random() - 0.5).forEach(opt => {
        const b = document.createElement('button');
        b.className = 'btn btn-secondary';
        b.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, monospace';
        b.style.fontSize = '17px';
        b.textContent = opt;
        b.addEventListener('click', () => {
          if (opt === TARGET) {
            clearInterval(intId);
            api().nextStage("Sharp eyes! No typos today.", '🔍');
          } else {
            api().recordError(`You clicked "${opt}" instead of "${TARGET}". Close doesn't count!`, '🧐');
            draw();
          }
        });
        g.appendChild(b);
      });
    }

    draw();
    const intId = setInterval(() => { api().AudioFX.dodge(); draw(); }, 2600);
    api().setCleanup(() => clearInterval(intId));
  }

  // ---------------------------------------------------------
  // STAGE 30: Precision Bar Stop (3 in a row)
  // ---------------------------------------------------------
  function stage30_BarStop(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Precision Calibration <span id="bs30-cnt" style="color:var(--primary); font-size:18px;">(0 / 3)</span></h1>
        <p class="stage-sub">Click <strong>STOP</strong> while the white needle is inside the green zone — <strong>3 times in a row!</strong></p>
        <div style="position:relative; height:36px; background:#1e293b; border-radius:10px; margin:26px 0; overflow:hidden;">
          <div id="bs30-zone" style="position:absolute; top:0; bottom:0; background:#22c55e; opacity:0.85;"></div>
          <div id="bs30-needle" style="position:absolute; top:0; bottom:0; width:6px; background:#fff; box-shadow:0 0 10px #fff;"></div>
        </div>
        <div style="text-align:center;">
          <button class="btn btn-primary" id="bs30-btn" style="min-width:180px; padding:14px 28px; font-size:16px;">STOP!</button>
        </div>
      </div>
    `;

    let streak = 0;
    let pos = 0, dir = 1, raf = null;
    let zLeft = 38, zWidth = 24;

    function setupZone() {
      zWidth = [24, 17, 12][streak];
      zLeft = 14 + Math.random() * (72 - zWidth);
      $('bs30-zone').style.left = zLeft + '%';
      $('bs30-zone').style.width = zWidth + '%';
    }

    function step() {
      const speed = 1.4 + streak * 0.65;
      pos += dir * speed;
      if (pos >= 98) { pos = 98; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      $('bs30-needle').style.left = pos + '%';
      raf = requestAnimationFrame(step);
    }

    $('bs30-btn').addEventListener('click', () => {
      if (pos >= zLeft && pos <= zLeft + zWidth) {
        streak += 1;
        api().AudioFX.ding();
        $('bs30-cnt').textContent = `(${streak} / 3)`;
        if (streak >= 3) {
          cancelAnimationFrame(raf);
          api().nextStage("Surgical precision! 3 for 3.", '🎯');
        } else {
          api().setMilo(`Hit! Making the green zone smaller AND faster.`, '😈');
          setupZone();
        }
      } else {
        streak = 0;
        $('bs30-cnt').textContent = '(0 / 3)';
        api().recordError("Missed the green zone! Streak reset to 0.", '😬');
        setupZone();
      }
    });

    setupZone();
    step();
    api().setCleanup(() => cancelAnimationFrame(raf));
  }

  // ---------------------------------------------------------
  // STAGE 31: Vanishing Teleport Button + Red Decoy
  // ---------------------------------------------------------
  function stage31_VanishingButton(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Catch the Blue Button <span id="vb-cnt" style="color:var(--primary); font-size:18px;">(0 / 5)</span></h1>
        <p class="stage-sub">Click the teleporting <strong>BLUE</strong> button 5 times. Clicking the <strong>RED</strong> decoy resets you to 0!</p>
        <div class="arena" id="vb-arena" style="height:220px;">
          <button class="btn btn-primary" id="vb-good" style="position:absolute; padding:10px 16px;">CLICK</button>
          <button class="btn btn-danger" id="vb-bad" style="position:absolute; padding:10px 16px;">CLICK</button>
        </div>
      </div>
    `;

    const arena = $('vb-arena');
    const good = $('vb-good');
    const bad = $('vb-bad');
    let hits = 0;

    function moveBoth() {
      const mx = Math.max(20, arena.clientWidth - 110);
      const my = Math.max(20, arena.clientHeight - 55);
      const gx = 10 + Math.random() * mx;
      const gy = 10 + Math.random() * my;
      good.style.left = gx + 'px';
      good.style.top = gy + 'px';
      bad.style.left = (10 + Math.random() * mx) + 'px';
      bad.style.top = (10 + Math.random() * my) + 'px';
    }

    good.addEventListener('click', () => {
      hits += 1;
      api().AudioFX.click();
      $('vb-cnt').textContent = `(${hits} / 5)`;
      if (hits >= 5) {
        clearInterval(intId);
        api().nextStage("5/5! Your mouse must be smoking.", '🔥');
      } else {
        moveBoth();
      }
    });

    bad.addEventListener('click', () => {
      hits = 0;
      $('vb-cnt').textContent = '(0 / 5)';
      api().recordError("That was the RED decoy! Back to 0!", '😂');
      moveBoth();
    });

    moveBoth();
    const intId = setInterval(moveBoth, 1150);
    api().setCleanup(() => clearInterval(intId));
  }

  // ---------------------------------------------------------
  // STAGE 32: Balance the Seesaw (6 seconds)
  // ---------------------------------------------------------
  function stage32_Seesaw(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Balance the Ball <span id="ss-time" style="color:var(--primary); font-size:18px;">(6.0s left)</span></h1>
        <p class="stage-sub">Keep the ball inside the green center zone for 6 seconds using <strong>← / →</strong> keys or buttons!</p>
        <div style="position:relative; height:64px; background:#f1f5f9; border:1.5px solid var(--border); border-radius:12px; margin:20px 0; overflow:hidden;">
          <div style="position:absolute; left:34%; width:32%; top:0; bottom:0; background:rgba(34,197,94,0.22); border-left:2px dashed #16a34a; border-right:2px dashed #16a34a;"></div>
          <div id="ss-ball" style="position:absolute; top:16px; width:30px; height:30px; border-radius:50%; background:var(--primary); box-shadow:0 4px 10px rgba(37,99,235,0.4);"></div>
        </div>
        <div class="btn-row" style="justify-content:center;">
          <button class="btn btn-secondary" id="ss-l">← Nudge Left</button>
          <button class="btn btn-secondary" id="ss-r">Nudge Right →</button>
        </div>
      </div>
    `;

    let pos = 50, vel = 0.25, leftTime = 6.0, done = false;

    function nudge(d) {
      vel += d * 0.85;
      api().AudioFX.click();
    }

    $('ss-l').addEventListener('click', () => nudge(-1));
    $('ss-r').addEventListener('click', () => nudge(1));
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') nudge(-1);
      if (e.key === 'ArrowRight') nudge(1);
    };
    window.addEventListener('keydown', onKey);

    const pokeInt = setInterval(() => {
      if (done) return;
      vel += (Math.random() < 0.5 ? -1 : 1) * 0.75;
      api().setMilo("*poke*", '👉');
    }, 1800);

    const tick = setInterval(() => {
      if (done) return;
      // Slight unstable gravity away from center
      vel += (pos - 50) * 0.008;
      vel *= 0.96;
      pos += vel;
      if (pos < 4) { pos = 4; vel = Math.abs(vel) * 0.5; }
      if (pos > 96) { pos = 96; vel = -Math.abs(vel) * 0.5; }
      $('ss-ball').style.left = `calc(${pos}% - 15px)`;

      if (pos >= 34 && pos <= 66) {
        leftTime = Math.max(0, leftTime - 0.05);
        $('ss-time').textContent = `(${leftTime.toFixed(1)}s left)`;
        if (leftTime <= 0) {
          done = true;
          clearInterval(tick);
          clearInterval(pokeInt);
          api().nextStage("Perfectly balanced, as all rage-bait should be.", '⚖️');
        }
      } else {
        leftTime = Math.min(6.0, leftTime + 0.08);
        $('ss-time').textContent = `(${leftTime.toFixed(1)}s left)`;
      }
    }, 50);

    api().setCleanup(() => {
      clearInterval(tick);
      clearInterval(pokeInt);
      window.removeEventListener('keydown', onKey);
    });
  }

  // ---------------------------------------------------------
  // STAGE 33: Speed Typing Under Backspace Sabotage
  // ---------------------------------------------------------
  function stage33_BackspaceSabotage(root) {
    const TARGET = 'milo is totally fair';
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Type Faster Than Milo!</h1>
        <p class="stage-sub">Type <span class="target-phrase">${TARGET}</span> and hit Submit. Warning: Milo hits Backspace every 2.1 seconds!</p>
        <input type="text" class="pw-input" id="bs33-in" placeholder="Type fast..." autocomplete="off" />
        <div class="btn-row">
          <button class="btn btn-primary" id="bs33-sub">Submit</button>
        </div>
      </div>
    `;

    const inp = $('bs33-in');
    inp.focus();

    const sabInt = setInterval(() => {
      if (inp.value.length > 0) {
        inp.value = inp.value.slice(0, -1);
        api().AudioFX.dodge();
        api().setMilo("Oops, leaned on your Backspace key!", '😈');
      }
    }, 2100);

    function check() {
      if (inp.value.trim().toLowerCase() === TARGET) {
        clearInterval(sabInt);
        api().nextStage("WPM off the charts! Glad you agree I'm fair.", '💨');
      } else {
        api().recordError("Not quite! Keep typing faster!", '⌨️');
      }
    }

    $('bs33-sub').addEventListener('click', check);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    api().setCleanup(() => clearInterval(sabInt));
  }

  // ---------------------------------------------------------
  // STAGE 34: The Shrinking Safe Circle (7 seconds)
  // ---------------------------------------------------------
  function stage34_SafeCircle(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Stay Inside the Circle <span id="sc-t" style="color:var(--primary); font-size:18px;">(7.0s)</span></h1>
        <p class="stage-sub">Click the glowing circle to start, then keep your cursor inside it as it drifts and shrinks!</p>
        <div class="arena" id="sc-arena" style="height:230px; background:#0f172a; border-color:#334155;">
          <div id="sc-orb" style="position:absolute; width:96px; height:96px; border-radius:50%; background:rgba(34,197,94,0.28); border:3px solid #4ade80; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:12px; cursor:pointer;">CLICK ME</div>
        </div>
      </div>
    `;

    const arena = $('sc-arena');
    const orb = $('sc-orb');
    let cx = 260, cy = 115, r = 48, vx = 1.6, vy = 1.25;
    let active = false, left = 7.0, mx = -999, my = -999, raf = null, done = false;

    function place() {
      orb.style.width = (r * 2) + 'px';
      orb.style.height = (r * 2) + 'px';
      orb.style.left = (cx - r) + 'px';
      orb.style.top = (cy - r) + 'px';
    }

    arena.addEventListener('mousemove', (e) => {
      const rect = arena.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    });

    orb.addEventListener('click', () => {
      if (active || done) return;
      active = true;
      orb.textContent = 'STAY!';
      api().AudioFX.click();
    });

    let last = performance.now();
    function step(now) {
      if (done) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = arena.clientWidth || 560;
      const h = arena.clientHeight || 230;

      if (active) {
        cx += vx; cy += vy;
        if (cx < r + 6 || cx > w - r - 6) vx *= -1;
        if (cy < r + 6 || cy > h - r - 6) vy *= -1;
        r = Math.max(24, 48 - (7.0 - left) * 3.2);
        place();

        if (Math.hypot(mx - cx, my - cy) > r + 4) {
          active = false;
          left = 7.0;
          r = 48;
          orb.textContent = 'CLICK ME';
          $('sc-t').textContent = '(7.0s)';
          place();
          api().recordError("You stepped outside the circle! Start over.", '⭕');
        } else {
          left = Math.max(0, left - dt);
          $('sc-t').textContent = `(${left.toFixed(1)}s)`;
          if (left <= 0) {
            done = true;
            api().nextStage("Steady tracking! You're basically an aimbot.", '🎯');
            return;
          }
        }
      }
      raf = requestAnimationFrame(step);
    }

    place();
    raf = requestAnimationFrame(step);
    api().setCleanup(() => cancelAnimationFrame(raf));
  }

  // ---------------------------------------------------------
  // STAGE 35: Cross-Wired Form
  // ---------------------------------------------------------
  function stage35_CrossWiredForm(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Fill Out This Totally Normal Form</h1>
        <p class="stage-sub">Put <strong>CAT</strong> in Animal, <strong>RED</strong> in Color, and <strong>PIZZA</strong> in Food. (Good luck!)</p>
        <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
          <label style="font-size:12.5px; font-weight:700;">Animal (need: CAT)
            <input class="pw-input" id="cw-0" style="margin:4px 0 0;" autocomplete="off" />
          </label>
          <label style="font-size:12.5px; font-weight:700;">Color (need: RED)
            <input class="pw-input" id="cw-1" style="margin:4px 0 0;" autocomplete="off" />
          </label>
          <label style="font-size:12.5px; font-weight:700;">Food (need: PIZZA)
            <input class="pw-input" id="cw-2" style="margin:4px 0 0;" autocomplete="off" />
          </label>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="cw-sub">Submit Form</button>
        </div>
      </div>
    `;

    // Typing into i actually writes into (i + 1) % 3!
    const boxes = [$('cw-0'), $('cw-1'), $('cw-2')];
    boxes.forEach((box, idx) => {
      box.addEventListener('keydown', (e) => {
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          const target = boxes[(idx + 1) % 3];
          target.value += e.key;
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          const target = boxes[(idx + 1) % 3];
          target.value = target.value.slice(0, -1);
        }
      });
    });

    $('cw-sub').addEventListener('click', () => {
      const a = boxes[0].value.trim().toUpperCase();
      const c = boxes[1].value.trim().toUpperCase();
      const f = boxes[2].value.trim().toUpperCase();
      if (a === 'CAT' && c === 'RED' && f === 'PIZZA') {
        api().nextStage("Cross-wired form conquered! Our intern wired it wrong.", '🔌');
      } else {
        api().recordError(`Got Animal="${a}", Color="${c}", Food="${f}". Look where your letters go!`, '🤪');
      }
    });
  }

  // ---------------------------------------------------------
  // STAGE 36: Cookie Consent Speedrun (Turn all 8 OFF in 9s)
  // ---------------------------------------------------------
  function stage36_CookieSpeedrun(root) {
    const ITEMS = [
      'Sell soul to advertisers', 'Track your smart fridge', 'Email your ex', 'Mine crypto on your mouse',
      'Share browser tabs live', 'Auto-order 50lb of Mayo', 'Enable loud autoplay', 'Subscribe to fax spam'
    ];
    let left = 9.0;
    let started = false;
    let done = false;

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Opt Out of Cookies! <span id="ck-t" style="color:var(--danger); font-size:18px;">(9.0s)</span></h1>
        <p class="stage-sub">Turn <strong>ALL 8</strong> trackers OFF and click <strong>Save</strong> before we auto-accept them all!</p>
        <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:8px; margin-bottom:14px;">
          ${ITEMS.map((t, i) => `
            <div class="toggle-row" style="padding:7px 10px; font-size:12px;">
              <span>${t}</span>
              <button class="switch on" id="ck-${i}" type="button"></button>
            </div>
          `).join('')}
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="ck-save">Save Preferences</button>
        </div>
      </div>
    `;

    const sw = ITEMS.map((_, i) => $(`ck-${i}`));
    sw.forEach(b => {
      b.addEventListener('click', () => {
        started = true;
        b.classList.toggle('on');
        api().AudioFX.click();
      });
    });

    const tick = setInterval(() => {
      if (!started || done) return;
      left = Math.max(0, left - 0.1);
      $('ck-t').textContent = `(${left.toFixed(1)}s)`;
      if (left <= 0) {
        sw.forEach(b => b.classList.add('on'));
        left = 9.0;
        started = false;
        $('ck-t').textContent = '(9.0s)';
        api().recordError("Time's up! Auto-accepted ALL cookies! Try faster!", '🍪');
      }
    }, 100);

    $('ck-save').addEventListener('click', () => {
      if (sw.every(b => !b.classList.contains('on'))) {
        done = true;
        clearInterval(tick);
        api().nextStage("GDPR champion! Zero cookies accepted.", '🛡️');
      } else {
        api().recordError("You left some trackers ON! Turn ALL 8 off!", '😒');
      }
    });

    api().setCleanup(() => clearInterval(tick));
  }

  // ---------------------------------------------------------
  // STAGE 37: Fake 500ms Input Lag Clicker
  // ---------------------------------------------------------
  function stage37_LagClicker(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">High-Latency Clicking <span id="lg-cnt" style="color:var(--primary); font-size:18px;">(0 / 5)</span></h1>
        <p class="stage-sub">Click the button 5 times. Sorry, our server is hosted on a potato (500ms lag).</p>
        <div class="arena" id="lg-arena" style="height:200px;">
          <button class="btn btn-primary" id="lg-btn" style="position:absolute; left:40%; top:40%;">Click (500ms ping)</button>
        </div>
      </div>
    `;

    const arena = $('lg-arena');
    const btn = $('lg-btn');
    let hits = 0;
    let pending = false;
    let tId = null;

    btn.addEventListener('click', () => {
      if (pending) {
        api().recordError("Stop double-clicking! You lagged the potato!", '🥔');
        return;
      }
      pending = true;
      btn.textContent = 'Sending...';
      tId = setTimeout(() => {
        pending = false;
        hits += 1;
        api().AudioFX.click();
        $('lg-cnt').textContent = `(${hits} / 5)`;
        if (hits >= 5) {
          api().nextStage("Survived dial-up ping! Impressive patience.", '📶');
          return;
        }
        btn.textContent = 'Click (500ms ping)';
        btn.style.left = (15 + Math.random() * Math.max(40, arena.clientWidth - 190)) + 'px';
        btn.style.top = (15 + Math.random() * Math.max(40, arena.clientHeight - 60)) + 'px';
      }, 480);
    });

    api().setCleanup(() => clearTimeout(tId));
  }

  // ---------------------------------------------------------
  // STAGE 38: Mystery Binary Switches (Reach 13)
  // ---------------------------------------------------------
  function stage38_BinaryPuzzle(root) {
    const VALS = [8, 1, 4, 2]; // Shuffled bit weights!
    const on = [false, false, false, false];

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Set Total Power to <span style="color:var(--primary)">13</span></h1>
        <p class="stage-sub">Flip the mystery switches until the total equals <strong>13</strong>. (Labels fell off.)</p>
        <div style="text-align:center; font-size:54px; font-weight:900; margin:10px 0 18px;" id="bin-sum">0</div>
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px;">
          ${VALS.map((_, i) => `
            <div style="display:flex; flex-direction:column; align-items:center; gap:8px; padding:12px; background:#f8fafc; border:1px solid var(--border); border-radius:10px;">
              <strong style="font-size:16px;">?</strong>
              <button class="switch" id="bin-${i}" type="button"></button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    VALS.forEach((_, i) => {
      $(`bin-${i}`).addEventListener('click', () => {
        on[i] = !on[i];
        $(`bin-${i}`).classList.toggle('on', on[i]);
        api().AudioFX.click();
        const sum = on.reduce((acc, v, idx) => acc + (v ? VALS[idx] : 0), 0);
        $('bin-sum').textContent = sum;
        if (sum === 13) {
          api().nextStage("13 on the dot! Binary wizard.", '💻');
        }
      });
    });
  }

  // ---------------------------------------------------------
  // STAGE 39: The Moving Goalpost (Drag Cube to Zone)
  // ---------------------------------------------------------
  function stage39_MovingGoalpost(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Drag the Cube to the Goal</h1>
        <p class="stage-sub">Drop the blue cube inside the green zone. Surely the goal won't move.</p>
        <div class="arena" id="mg-arena" style="height:230px;">
          <div id="mg-goal" style="position:absolute; right:18px; top:18px; width:90px; height:70px; border:2.5px dashed #16a34a; background:rgba(34,197,94,0.12); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; color:#15803d; transition:left 0.2s, top 0.2s;">DROP ZONE</div>
          <div id="mg-cube" style="position:absolute; left:22px; bottom:22px; width:56px; height:56px; background:var(--primary); color:#fff; border-radius:10px; display:flex; align-items:center; justify-content:center; font-weight:900; cursor:grab; box-shadow:0 8px 18px rgba(37,99,235,0.35);">DRAG</div>
        </div>
      </div>
    `;

    const arena = $('mg-arena');
    const goal = $('mg-goal');
    const cube = $('mg-cube');
    let dodges = 0, dragging = false, ox = 0, oy = 0, done = false;

    const spots = [
      { left: '18px', top: '18px' },
      { left: 'calc(100% - 108px)', top: 'calc(100% - 88px)' }
    ];

    cube.addEventListener('pointerdown', (e) => {
      if (done) return;
      dragging = true;
      const r = cube.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      cube.setPointerCapture(e.pointerId);
    });

    cube.addEventListener('pointermove', (e) => {
      if (!dragging || done) return;
      const ar = arena.getBoundingClientRect();
      const nx = Math.max(0, Math.min(ar.width - 56, e.clientX - ar.left - ox));
      const ny = Math.max(0, Math.min(ar.height - 56, e.clientY - ar.top - oy));
      cube.style.bottom = 'auto';
      cube.style.left = nx + 'px';
      cube.style.top = ny + 'px';

      const cr = cube.getBoundingClientRect();
      const gr = goal.getBoundingClientRect();
      const dist = Math.hypot((cr.left + 28) - (gr.left + 45), (cr.top + 28) - (gr.top + 35));
      if (dist < 62) {
        if (dodges < 2) {
          goal.style.right = 'auto';
          goal.style.left = spots[dodges].left;
          goal.style.top = spots[dodges].top;
          dodges += 1;
          api().AudioFX.dodge();
          api().setMilo(dodges === 1 ? "Literally moving the goalposts!" : "One more move! Okay I'm done.", '😈');
        } else if (dist < 42) {
          done = true;
          dragging = false;
          api().nextStage("SLAM DUNK! Entering Nightmare Mode now...", '🏀');
        }
      }
    });

    cube.addEventListener('pointerup', () => { dragging = false; });
  }

  // ---------------------------------------------------------
  // STAGE 40 (NIGHTMARE): Laser Grid Dash
  // ---------------------------------------------------------
  function stage40_LaserGrid(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Laser Security Dash</h1>
        <p class="stage-sub">Click <strong>START</strong>, then cross to <strong>GOAL</strong> without touching any active red laser beams!</p>
        <div class="maze-wrap" id="lz-wrap" style="height:220px;">
          <div class="maze-zone" id="lz-start" style="left:12px; top:70px; width:74px; height:80px; background:#2563eb;">START</div>
          <div id="lz-1" style="position:absolute; left:30%; top:0; bottom:0; width:16px; background:#ef4444; box-shadow:0 0 14px #ef4444; transition:opacity 0.12s;"></div>
          <div id="lz-2" style="position:absolute; left:52%; top:0; bottom:0; width:16px; background:#ef4444; box-shadow:0 0 14px #ef4444; transition:opacity 0.12s;"></div>
          <div id="lz-3" style="position:absolute; left:74%; top:0; bottom:0; width:16px; background:#ef4444; box-shadow:0 0 14px #ef4444; transition:opacity 0.12s;"></div>
          <div class="maze-zone" id="lz-goal" style="right:12px; top:70px; width:74px; height:80px; background:#16a34a;">GOAL</div>
        </div>
      </div>
    `;

    let running = false;
    const active = [true, false, true];
    const beams = [$('lz-1'), $('lz-2'), $('lz-3')];

    function syncBeams() {
      beams.forEach((b, i) => {
        b.style.opacity = active[i] ? '1' : '0.08';
      });
    }
    syncBeams();

    const intId = setInterval(() => {
      active[0] = !active[0];
      active[1] = !active[1];
      active[2] = !active[2];
      syncBeams();
    }, 950);

    $('lz-start').addEventListener('click', () => {
      running = true;
      api().AudioFX.click();
      api().setMilo("Go! Time the lasers!", '⚡');
    });

    beams.forEach((b, i) => {
      b.addEventListener('mousemove', () => {
        if (running && active[i]) {
          running = false;
          api().recordError("ZAPPED! You walked right into a live laser!", '⚡');
        }
      });
    });

    $('lz-wrap').addEventListener('mouseleave', () => {
      if (running) {
        running = false;
        api().recordError("Stay inside the laser chamber!", '🚫');
      }
    });

    $('lz-goal').addEventListener('mouseenter', () => {
      if (!running) return;
      running = false;
      clearInterval(intId);
      api().nextStage("Mission Impossible theme plays faintly.", '🕶️');
    });

    api().setCleanup(() => clearInterval(intId));
  }

  // ---------------------------------------------------------
  // STAGE 41 (NIGHTMARE): Rapid Math Survival (5 in a row)
  // ---------------------------------------------------------
  function stage41_RapidMath(root) {
    let streak = 0, timeLeft = 3200, maxT = 3200, started = false, ans = 0;

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Rapid Math Survival <span id="rm-cnt" style="color:var(--primary); font-size:18px;">(0 / 5)</span></h1>
        <p class="stage-sub">Solve <strong>5 equations in a row</strong> before the timer empties!</p>
        <div class="stroop-timer-track"><div class="stroop-timer-fill" id="rm-bar"></div></div>
        <div class="math-eq" id="rm-eq"></div>
        <div class="math-grid" id="rm-grid"></div>
      </div>
    `;

    function nextQ() {
      const a = 4 + Math.floor(Math.random() * 14);
      const b = 3 + Math.floor(Math.random() * 12);
      const sub = Math.random() < 0.4;
      ans = sub ? (a + b) - b + (a > b ? a - b : b - a) : a + b;
      const eq = sub ? `${Math.max(a, b) + 5} − ${Math.min(a, b)}` : `${a} + ${b}`;
      ans = sub ? (Math.max(a, b) + 5 - Math.min(a, b)) : (a + b);

      $('rm-eq').textContent = eq + ' = ?';
      const opts = new Set([ans]);
      while (opts.size < 4) opts.add(ans + (Math.floor(Math.random() * 7) - 3) || ans + 4);

      const grid = $('rm-grid');
      grid.innerHTML = '';
      [...opts].sort(() => Math.random() - 0.5).forEach(v => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary';
        btn.textContent = v;
        btn.addEventListener('click', () => {
          started = true;
          if (v === ans) {
            streak += 1;
            api().AudioFX.click();
            $('rm-cnt').textContent = `(${streak} / 5)`;
            if (streak >= 5) {
              clearInterval(tInt);
              api().nextStage("Human calculator! 5/5 under pressure.", '🧮');
            } else {
              nextQ();
            }
          } else {
            streak = 0; started = false;
            $('rm-cnt').textContent = '(0 / 5)';
            api().recordError(`Nope! Answer was ${ans}. Back to 0!`, '😵');
            nextQ();
          }
        });
        grid.appendChild(btn);
      });

      maxT = Math.max(2400, 3400 - streak * 180);
      timeLeft = maxT;
      $('rm-bar').style.width = '100%';
    }

    const tInt = setInterval(() => {
      if (!started) return;
      timeLeft -= 60;
      $('rm-bar').style.width = Math.max(0, (timeLeft / maxT) * 100) + '%';
      if (timeLeft <= 0) {
        streak = 0; started = false;
        $('rm-cnt').textContent = '(0 / 5)';
        api().recordError("Time's up! Back to 0 / 5.", '⏰');
        nextQ();
      }
    }, 60);

    nextQ();
    api().setCleanup(() => clearInterval(tInt));
  }

  // ---------------------------------------------------------
  // STAGE 42 (NIGHTMARE): Inverted Mirror Maze
  // ---------------------------------------------------------
  function stage42_InvertedMaze(root) {
    const walls = [
      { l: 0, t: 0, w: 100, h: 7 },
      { l: 0, t: 93, w: 100, h: 7 },
      { l: 33, t: 7, w: 7, h: 58 },
      { l: 64, t: 35, w: 7, h: 58 }
    ];

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Inverted Mirror Maze</h1>
        <p class="stage-sub">Move your <strong>180° inverted</strong> cursor into <strong>START</strong>, then guide it to <strong>GOAL</strong> without hitting red walls!</p>
        <div class="mirror-arena" id="im-arena" style="height:230px;">
          ${walls.map((w, i) => `<div class="maze-wall" id="im-w-${i}" style="left:${w.l}%; top:${w.t}%; width:${w.w}%; height:${w.h}%;"></div>`).join('')}
          <div class="maze-zone" id="im-start" style="left:4%; top:15%; width:18%; height:32%; background:#2563eb; pointer-events:none;">START</div>
          <div class="maze-zone" id="im-goal" style="right:4%; top:15%; width:18%; height:32%; background:#16a34a; pointer-events:none;">GOAL</div>
          <div class="fake-cursor" id="im-cur" style="left:50%; top:50%;">➤</div>
        </div>
      </div>
    `;

    const arena = $('im-arena');
    const cur = $('im-cur');
    let running = false;

    function inside(fx, fy, el) {
      const ar = arena.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      const x = ar.left + fx, y = ar.top + fy;
      return x >= er.left && x <= er.right && y >= er.top && y <= er.bottom;
    }

    arena.addEventListener('mousemove', (e) => {
      const r = arena.getBoundingClientRect();
      const fx = r.width - (e.clientX - r.left);
      const fy = r.height - (e.clientY - r.top);
      cur.style.left = fx + 'px';
      cur.style.top = fy + 'px';

      if (!running && inside(fx, fy, $('im-start'))) {
        running = true;
        api().AudioFX.click();
        api().setMilo("Inverted maze ACTIVE! Don't touch red!", '🪞');
        return;
      }

      if (running) {
        if (inside(fx, fy, $('im-goal'))) {
          running = false;
          api().nextStage("You beat an inverted maze?! Your brain is built different.", '🧬');
          return;
        }
        for (let i = 0; i < walls.length; i++) {
          if (inside(fx, fy, $(`im-w-${i}`))) {
            running = false;
            api().recordError("BONK! Inverted wall hit! Back to START.", '💥');
            return;
          }
        }
      }
    });
  }

  // ---------------------------------------------------------
  // STAGE 43 (NIGHTMARE): Whack-a-Milo (Hit 7, No Civilians!)
  // ---------------------------------------------------------
  function stage43_WhackMilo(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Whack-a-Milo <span id="wm-cnt" style="color:var(--primary); font-size:18px;">(0 / 7)</span></h1>
        <p class="stage-sub">Click <strong>😈 Milo</strong> 7 times! NEVER click <strong>😇 Innocent User</strong> or you reset to 0!</p>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; max-width:340px; margin:14px auto;">
          ${Array.from({ length: 9 }, (_, i) => `<button class="btn btn-secondary" id="wm-${i}" style="height:64px; font-size:28px; padding:0;"></button>`).join('')}
        </div>
      </div>
    `;

    let score = 0;
    const cells = Array.from({ length: 9 }, (_, i) => $(`wm-${i}`));
    const stateArr = Array(9).fill('');

    function spawn() {
      cells.forEach((c, i) => { c.textContent = ''; stateArr[i] = ''; });
      const idx1 = Math.floor(Math.random() * 9);
      let idx2 = Math.floor(Math.random() * 9);
      while (idx2 === idx1) idx2 = Math.floor(Math.random() * 9);
      stateArr[idx1] = 'milo';
      cells[idx1].textContent = '😈';
      stateArr[idx2] = 'good';
      cells[idx2].textContent = '😇';
    }

    cells.forEach((c, i) => {
      c.addEventListener('click', () => {
        if (stateArr[i] === 'milo') {
          score += 1;
          stateArr[i] = '';
          c.textContent = '💥';
          api().AudioFX.ding();
          $('wm-cnt').textContent = `(${score} / 7)`;
          if (score >= 7) {
            clearInterval(intId);
            api().nextStage("OW! Okay, okay, stop hitting me!", '🤕');
          }
        } else if (stateArr[i] === 'good') {
          score = 0;
          $('wm-cnt').textContent = '(0 / 7)';
          api().recordError("You whacked an innocent user! Back to 0!", '😱');
        }
      });
    });

    spawn();
    const intId = setInterval(spawn, 900);
    api().setCleanup(() => clearInterval(intId));
  }

  // ---------------------------------------------------------
  // STAGE 44 (NIGHTMARE): Memory Captcha Grid (4x4)
  // ---------------------------------------------------------
  function stage44_MemoryGrid(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Flash Memory Verification</h1>
        <p class="stage-sub" id="mg44-sub">Memorize all <strong>4 🔥 tiles</strong>! They hide in 2.2 seconds...</p>
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; max-width:300px; margin:12px auto;" id="mg44-grid"></div>
      </div>
    `;

    let targets = new Set();
    let found = new Set();
    let locked = true;
    let tId = null;

    function startRound() {
      locked = true;
      found.clear();
      targets.clear();
      while (targets.size < 4) targets.add(Math.floor(Math.random() * 16));
      $('mg44-sub').innerHTML = 'Memorize all <strong>4 🔥 tiles</strong>! They hide in 2.2 seconds...';

      const g = $('mg44-grid');
      g.innerHTML = '';
      for (let i = 0; i < 16; i++) {
        const b = document.createElement('button');
        b.className = 'btn btn-secondary';
        b.style.cssText = 'height:54px; font-size:22px; padding:0;';
        b.textContent = targets.has(i) ? '🔥' : '';
        b.addEventListener('click', () => {
          if (locked || found.has(i)) return;
          if (targets.has(i)) {
            found.add(i);
            b.textContent = '🔥';
            b.style.background = 'var(--success-soft)';
            b.style.borderColor = '#86efac';
            api().AudioFX.click();
            if (found.size === 4) {
              api().nextStage("Photographic memory! Entering Omega Chaos...", '🧠');
            }
          } else {
            api().recordError("Wrong tile! Shuffling a brand new board!", '🔥');
            startRound();
          }
        });
        g.appendChild(b);
      }

      clearTimeout(tId);
      tId = setTimeout(() => {
        locked = false;
        [...g.children].forEach(c => { c.textContent = '?'; });
        $('mg44-sub').textContent = 'Now click all 4 🔥 tiles from memory!';
      }, 2200);
    }

    startRound();
    api().setCleanup(() => clearTimeout(tId));
  }

  // ---------------------------------------------------------
  // STAGE 45 (OMEGA CHAOS): Dual-Task Battery + Stroop
  // ---------------------------------------------------------
  function stage45_DualTask(root) {
    const COLORS = [
      { name: 'RED', hex: '#dc2626' },
      { name: 'BLUE', hex: '#2563eb' },
      { name: 'GREEN', hex: '#16a34a' }
    ];
    let bat = 100, solved = 0, target = '', done = false;

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Dual-Task Panic <span id="dt-cnt" style="color:var(--primary); font-size:18px;">(0 / 3)</span></h1>
        <p class="stage-sub">Keep the battery alive with <strong>⚡ CHARGE</strong> while clicking the <strong>INK COLOR</strong> 3 times!</p>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">
          <div class="progress-track" style="flex:1; height:14px;"><div class="progress-fill" id="dt-bat" style="width:100%; background:#22c55e;"></div></div>
          <button class="btn btn-primary" id="dt-chg" style="padding:7px 14px; font-size:12.5px;">⚡ CHARGE</button>
        </div>
        <div style="text-align:center; font-size:38px; font-weight:900; margin:8px 0 12px;" id="dt-word">RED</div>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;" id="dt-btns"></div>
      </div>
    `;

    function nextWord() {
      const w = COLORS[Math.floor(Math.random() * 3)];
      const inks = COLORS.filter(c => c.name !== w.name);
      const ink = inks[Math.floor(Math.random() * inks.length)];
      target = ink.name;
      $('dt-word').textContent = w.name;
      $('dt-word').style.color = ink.hex;
    }

    COLORS.forEach(c => {
      const b = document.createElement('button');
      b.className = 'btn btn-secondary';
      b.textContent = c.name;
      b.addEventListener('click', () => {
        if (done) return;
        if (c.name === target) {
          solved += 1;
          api().AudioFX.ding();
          $('dt-cnt').textContent = `(${solved} / 3)`;
          if (solved >= 3) {
            done = true;
            clearInterval(drain);
            api().nextStage("Elite multitasking! Battery survived.", '🔋');
          } else nextWord();
        } else {
          bat = Math.max(5, bat - 25);
          api().recordError("Wrong ink color! Battery drained −25%!", '⚡');
          nextWord();
        }
      });
      $('dt-btns').appendChild(b);
    });

    $('dt-chg').addEventListener('click', () => {
      bat = Math.min(100, bat + 24);
      api().AudioFX.click();
    });

    const drain = setInterval(() => {
      if (done) return;
      bat = Math.max(0, bat - 2.3);
      $('dt-bat').style.width = bat + '%';
      $('dt-bat').style.background = bat < 30 ? '#ef4444' : '#22c55e';
      if (bat <= 0) {
        bat = 100;
        solved = 0;
        $('dt-cnt').textContent = '(0 / 3)';
        api().recordError("Battery died! Progress reset to 0 / 3!", '🪫');
      }
    }, 120);

    nextWord();
    api().setCleanup(() => clearInterval(drain));
  }

  // ---------------------------------------------------------
  // STAGE 46 (OMEGA CHAOS): Bullet Hell Cursor (Survive 8s)
  // ---------------------------------------------------------
  function stage46_BulletHell(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Dodge the Errors! <span id="bh-t" style="color:var(--primary); font-size:18px;">(8.0s)</span></h1>
        <p class="stage-sub">Click <strong>START</strong> inside the box, then dodge the bouncing red ERROR orbs for 8 seconds!</p>
        <div class="arena" id="bh-arena" style="height:230px; background:#0f172a; border-color:#334155;">
          <button class="btn btn-primary" id="bh-start" style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); z-index:10;">START SURVIVAL</button>
        </div>
      </div>
    `;

    const arena = $('bh-arena');
    let active = false, left = 8.0, mx = -999, my = -999, raf = null, done = false;
    const orbs = Array.from({ length: 5 }, (_, i) => {
      const el = document.createElement('div');
      el.style.cssText = 'position:absolute; width:28px; height:28px; border-radius:50%; background:#ef4444; color:#fff; font-size:10px; font-weight:900; display:flex; align-items:center; justify-content:center; box-shadow:0 0 12px #ef4444; pointer-events:none;';
      el.textContent = 'ERR';
      arena.appendChild(el);
      return { el, x: 40 + i * 95, y: 30 + (i % 2) * 140, vx: (i % 2 ? 2.4 : -2.6), vy: (i % 2 ? -2.2 : 2.5) };
    });

    arena.addEventListener('mousemove', (e) => {
      const r = arena.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    });

    arena.addEventListener('mouseleave', () => {
      if (active) fail("You left the arena! Stay inside!");
    });

    function fail(msg) {
      active = false;
      left = 8.0;
      $('bh-t').textContent = '(8.0s)';
      $('bh-start').style.display = 'inline-flex';
      api().recordError(msg, '💥');
    }

    $('bh-start').addEventListener('click', () => {
      active = true;
      $('bh-start').style.display = 'none';
      api().AudioFX.click();
    });

    let last = performance.now();
    function step(now) {
      if (done) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = arena.clientWidth || 560;
      const h = arena.clientHeight || 230;

      orbs.forEach(o => {
        o.x += o.vx; o.y += o.vy;
        if (o.x < 14 || o.x > w - 14) o.vx *= -1;
        if (o.y < 14 || o.y > h - 14) o.vy *= -1;
        o.el.style.left = (o.x - 14) + 'px';
        o.el.style.top = (o.y - 14) + 'px';
        if (active && Math.hypot(mx - o.x, my - o.y) < 17) {
          fail("HIT BY AN ERROR! Back to 8.0s!");
        }
      });

      if (active) {
        left = Math.max(0, left - dt);
        $('bh-t').textContent = `(${left.toFixed(1)}s)`;
        if (left <= 0) {
          done = true;
          api().nextStage("Untouchable! Bullet-hell master.", '🕺');
          return;
        }
      }
      raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    api().setCleanup(() => cancelAnimationFrame(raf));
  }

  // ---------------------------------------------------------
  // STAGE 47 (OMEGA CHAOS): Teleporting Red/Green Reflex x8
  // ---------------------------------------------------------
  function stage47_ExtremeReflex(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">Extreme Reflex Test <span id="er-cnt" style="color:var(--primary); font-size:18px;">(0 / 8)</span></h1>
        <p class="stage-sub">Click the button <strong>8 times on GREEN</strong>. It teleports AND randomly flashes RED!</p>
        <div class="arena" id="er-arena" style="height:220px;">
          <button class="btn btn-success" id="er-btn" style="position:absolute; left:40%; top:40%; padding:12px 22px;">GREEN!</button>
        </div>
      </div>
    `;

    const arena = $('er-arena');
    const btn = $('er-btn');
    let hits = 0, isRed = false, timer = null;

    function place() {
      btn.style.left = (14 + Math.random() * Math.max(40, arena.clientWidth - 150)) + 'px';
      btn.style.top = (14 + Math.random() * Math.max(40, arena.clientHeight - 60)) + 'px';
    }

    function flip() {
      isRed = Math.random() < 0.42;
      btn.className = isRed ? 'btn btn-danger' : 'btn btn-success';
      btn.textContent = isRed ? 'DON\'T CLICK!' : 'GREEN!';
      timer = setTimeout(flip, isRed ? 850 : 1250);
    }

    btn.addEventListener('click', () => {
      if (isRed) {
        hits = 0;
        $('er-cnt').textContent = '(0 / 8)';
        api().recordError("IT WAS RED! Back to 0 / 8!", '🚨');
        place();
      } else {
        hits += 1;
        api().AudioFX.click();
        $('er-cnt').textContent = `(${hits} / 8)`;
        if (hits >= 8) {
          clearTimeout(timer);
          api().nextStage("8/8! Lightning in human form.", '⚡');
        } else {
          place();
        }
      }
    });

    place();
    flip();
    api().setCleanup(() => clearTimeout(timer));
  }

  // ---------------------------------------------------------
  // STAGE 48 (OMEGA CHAOS): 1-to-12 Speed Grid (Shuffles at 6!)
  // ---------------------------------------------------------
  function stage48_OneToTwelve(root) {
    let next = 1, left = 14.0, started = false, done = false;
    let nums = Array.from({ length: 12 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);

    root.innerHTML = `
      <div>
        <h1 class="stage-title">Click 1 → 12 in Order! <span id="ot-t" style="color:var(--danger); font-size:18px;">(14.0s)</span></h1>
        <p class="stage-sub">Click every number from <strong>1 to 12</strong> before time runs out. (Next: <strong id="ot-next">1</strong>)</p>
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-top:14px;" id="ot-grid"></div>
      </div>
    `;

    function draw() {
      const g = $('ot-grid');
      g.innerHTML = '';
      nums.forEach(n => {
        const b = document.createElement('button');
        b.className = 'btn ' + (n < next ? 'btn-success' : 'btn-secondary');
        b.disabled = n < next;
        b.style.padding = '14px 0';
        b.style.fontSize = '18px';
        b.textContent = n;
        b.addEventListener('click', () => {
          started = true;
          if (n === next) {
            next += 1;
            api().AudioFX.click();
            $('ot-next').textContent = next <= 12 ? next : 'DONE!';
            if (next === 7) {
              nums = nums.sort(() => Math.random() - 0.5);
              api().AudioFX.dodge();
              api().setMilo("Halfway! Let's shuffle the rest!", '😈');
            }
            if (next > 12) {
              done = true;
              clearInterval(tInt);
              api().nextStage("1 to 12 demolished! Ready for the OMEGA BOSS?", '🔥');
            } else {
              draw();
            }
          } else {
            api().recordError(`Clicked ${n} instead of ${next}!`, '😬');
          }
        });
        g.appendChild(b);
      });
    }

    const tInt = setInterval(() => {
      if (!started || done) return;
      left = Math.max(0, left - 0.1);
      $('ot-t').textContent = `(${left.toFixed(1)}s)`;
      if (left <= 0) {
        next = 1; left = 14.0; started = false;
        nums = nums.sort(() => Math.random() - 0.5);
        $('ot-t').textContent = '(14.0s)';
        $('ot-next').textContent = '1';
        api().recordError("Time's up! Full reset to 1!", '⏰');
        draw();
      }
    }, 100);

    draw();
    api().setCleanup(() => clearInterval(tInt));
  }

  // ---------------------------------------------------------
  // STAGE 49 (OMEGA BOSS): Milo's Final Meltdown
  // ---------------------------------------------------------
  function stage49_OmegaBoss(root) {
    root.innerHTML = `
      <div>
        <h1 class="stage-title">💀 OMEGA BOSS: Shut Down Milo!</h1>
        <p class="stage-sub">Spam <strong>STOP MILO</strong> to 100%! Don't click on RED LIGHT, close shield pop-ups, and watch out for decoys at 60%!</p>
        <div class="boss-arena" id="ob-arena">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="boss-light" id="ob-light">🟢 GREEN — SPAM CLICK!</span>
            <strong id="ob-pct" style="font-size:18px;">0%</strong>
          </div>
          <div class="progress-track" style="height:14px; margin:12px 0;">
            <div class="progress-fill" id="ob-fill" style="width:0%; transition:width 0.08s linear;"></div>
          </div>
          <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;" id="ob-btns">
            <button class="btn btn-primary" id="ob-main" style="padding:13px 22px;">🛑 STOP MILO</button>
          </div>
        </div>
      </div>
    `;

    const arena = $('ob-arena');
    const light = $('ob-light');
    const fill = $('ob-fill');
    const pctEl = $('ob-pct');
    const btnWrap = $('ob-btns');

    let pct = 0, lState = 'GREEN', split = false, shield = false, done = false;

    function sync() {
      fill.style.width = pct.toFixed(1) + '%';
      pctEl.textContent = Math.floor(pct) + '%';
    }

    function renderBossButtons() {
      btnWrap.innerHTML = '';
      if (!split) {
        const b = document.createElement('button');
        b.className = 'btn btn-primary';
        b.style.padding = '13px 22px';
        b.textContent = '🛑 STOP MILO';
        b.addEventListener('click', onRealClick);
        btnWrap.appendChild(b);
      } else {
        const labels = ['🛑 STOP MILO', '💖 HELP MILO', '💖 HELP MILO'].sort(() => Math.random() - 0.5);
        labels.forEach(txt => {
          const b = document.createElement('button');
          b.className = 'btn btn-primary';
          b.style.padding = '11px 14px';
          b.textContent = txt;
          b.addEventListener('click', () => {
            if (txt.includes('STOP')) onRealClick();
            else {
              pct = Math.max(0, pct - 18);
              sync();
              api().recordError("Thanks for helping me! −18% shutdown!", '😈');
            }
          });
          btnWrap.appendChild(b);
        });
      }
    }

    function onRealClick() {
      if (done || shield) return;
      if (lState === 'RED') {
        pct = Math.max(0, pct - 24);
        sync();
        api().recordError("CLICKED ON RED LIGHT! −24%!", '🚨');
        return;
      }
      pct = Math.min(100, pct + 7.5);
      api().AudioFX.click();
      if (!split && pct >= 60) {
        split = true;
        api().setMilo("60%?! DEPLOYING CLONE DECOYS!", '🤯');
      }
      if (split) renderBossButtons();
      sync();
      if (pct >= 100) {
        done = true;
        clearInterval(decay);
        clearTimeout(lTimer);
        clearInterval(sInt);
        api().nextStage("NOOOOO! System shutting down... you actually beat all 49 stages...", '💀');
      }
    }

    renderBossButtons();

    const decay = setInterval(() => {
      if (done) return;
      pct = Math.max(0, pct - 0.7);
      sync();
    }, 150);

    let lTimer = null;
    function cycle() {
      if (done) return;
      lState = 'GREEN';
      arena.className = 'boss-arena';
      light.textContent = '🟢 GREEN — SPAM CLICK!';
      lTimer = setTimeout(() => {
        if (done) return;
        lState = 'WARN';
        arena.className = 'boss-arena warn';
        light.textContent = '🟡 STOP CLICKING SOON!';
        api().AudioFX.dodge();
        lTimer = setTimeout(() => {
          if (done) return;
          lState = 'RED';
          arena.className = 'boss-arena red';
          light.textContent = '🔴 RED LIGHT! DO NOT CLICK!';
          api().AudioFX.error();
          lTimer = setTimeout(cycle, 1250);
        }, 750);
      }, 2100 + Math.random() * 900);
    }
    cycle();

    const sInt = setInterval(() => {
      if (done || shield || pct < 20 || pct > 90) return;
      shield = true;
      const pop = document.createElement('div');
      pop.className = 'boss-popup';
      pop.innerHTML = `
        <div><strong>🛡️ Milo's Emergency Firewall</strong><p style="font-size:12px; color:var(--muted); margin:6px 0 0;">Close this shield to resume attacking!</p></div>
        <div class="btn-row"><button class="btn btn-secondary" id="ob-close">Dismiss Shield</button></div>
      `;
      arena.appendChild(pop);
      pop.querySelector('#ob-close').addEventListener('click', () => {
        api().AudioFX.click();
        pop.remove();
        shield = false;
      });
    }, 4800);

    api().setCleanup(() => {
      clearInterval(decay);
      clearTimeout(lTimer);
      clearInterval(sInt);
    });
  }

  return {
    meta: EXTRA_META,
    renderers: [
      stage20_Unsubscribe,
      stage21_ShyCheckbox,
      stage22_LieDetector,
      stage23_ShuffledKeyboard,
      stage24_LyingCountdown,
      stage25_SimonLies,
      stage26_OddEmoji,
      stage27_GravityCatch,
      stage28_ScrollLabyrinth,
      stage29_Lookalike,
      stage30_BarStop,
      stage31_VanishingButton,
      stage32_Seesaw,
      stage33_BackspaceSabotage,
      stage34_SafeCircle,
      stage35_CrossWiredForm,
      stage36_CookieSpeedrun,
      stage37_LagClicker,
      stage38_BinaryPuzzle,
      stage39_MovingGoalpost,
      stage40_LaserGrid,
      stage41_RapidMath,
      stage42_InvertedMaze,
      stage43_WhackMilo,
      stage44_MemoryGrid,
      stage45_DualTask,
      stage46_BulletHell,
      stage47_ExtremeReflex,
      stage48_OneToTwelve,
      stage49_OmegaBoss
    ]
  };
})();
