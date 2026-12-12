// ================= LIVE DEMO 1 — Hacker Lab (Earth's Bodyguards) =================
mission({
  id: 'live-hacker', talk: 'bodyguards', live: true, emoji: '🦹', title: 'Hacker Lab', short: 'The room invents passwords — a real hacker robot tries to crack them',
  slide: 'Slides 9–14',
  goal: 'A real password-cracking program runs on this laptop. Kids shout out pretend passwords — the robot attacks each one live. Who can make a password it can’t crack?',
  steps: [['⌨️', 'Kids invent a password'], ['📖', 'Robot tries famous passwords'], ['🔢', 'Robot tries every combination'], ['🏆', 'Strongest password wins']],
  tip: 'Warm-up: type <b>123456</b> (cracked on guess #1). Then ask the room for passwords and type them in — short ones like <b>cat7</b> fall in seconds, words like <b>Pizza2024</b> fall from the word list. Ask for a long silly sentence (“PurpleCamelsEat7Tacos!”) and watch the robot give up. The leaderboard keeps the strongest. Say clearly: <i>only pretend passwords — never your real one!</i> Press <b>Enter</b> to attack.',
  fact: '“123456” is the most used password in the world — hackers crack it in less than 1 second. Long, fun sentences are much stronger than short tricky words.',
  source: 'NordPass, Top 200 Most Common Passwords',
  render(el, done, step) {
    const COMMON = ['123456', '123456789', '12345678', 'password', 'qwerty', '12345', '1234567', '111111', '123123', 'abc123', 'password1', '1234', 'iloveyou', '000000', 'qwerty123', 'admin', 'letmein', 'welcome', '654321', 'monkey', 'dragon', 'football', 'princess', 'sunshine', 'master', 'hello', 'freedom', 'whatever', 'qazwsx', 'trustno1'];
    const WORDS = ['pizza', 'dragon', 'monkey', 'football', 'soccer', 'princess', 'sunshine', 'superman', 'batman', 'spiderman', 'pokemon', 'pikachu', 'minecraft', 'fortnite', 'roblox', 'love', 'cat', 'dog', 'hello', 'secret', 'shadow', 'family', 'school', 'summer', 'banana', 'chocolate', 'ninja', 'tiger', 'lion', 'messi', 'ronaldo', 'cairo', 'egypt', 'gamer', 'friend', 'apple', 'happy', 'mario', 'sonic', 'unicorn', 'panda', 'star', 'moon', 'sun', 'blue', 'red', 'green', 'king', 'queen', 'hero', 'magic', 'candy', 'cookie', 'puppy', 'kitty', 'money', 'football', 'basketball', 'barcelona', 'madrid', 'liverpool', 'ahly', 'zamalek'];
    const LIST = [...COMMON];
    WORDS.forEach(w => { const W = w[0].toUpperCase() + w.slice(1); [w, W, w.toUpperCase(), w + '1', w + '12', w + '123', W + '1', W + '123', w + '!', W + '!', W + '123!'].forEach(x => LIST.push(x)); for (let y = 1990; y <= 2030; y++) { LIST.push(w + y); LIST.push(W + y); } for (let n = 0; n < 100; n++) LIST.push(w + n); });
    const SETS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digit: '0123456789', sym: '!?#*@$%&-_.' };
    const HACKER_SPEED = 1e10;
    const fmt = s => {
      const Y = 3.15e7; if (s < 1) return 'less than 1 second';
      if (s < 60) return Math.round(s) + ' seconds'; if (s < 3600) return Math.round(s / 60) + ' minutes';
      if (s < 86400) return Math.round(s / 3600) + ' hours'; if (s < Y) return Math.round(s / 86400) + ' days';
      const y = s / Y; if (y < 1000) return Math.round(y) + ' years'; if (y < 1e6) return Math.round(y / 1000) + ' thousand years';
      if (y < 1e9) return Math.round(y / 1e6) + ' million years'; if (y < 1.4e10) return Math.round(y / 1e9) + ' billion years';
      return 'longer than the universe has existed';
    };
    const charset = pw => { let cs = ''; if (/[a-z]/.test(pw)) cs += SETS.lower; if (/[A-Z]/.test(pw)) cs += SETS.upper; if (/\d/.test(pw)) cs += SETS.digit; if (/[^A-Za-z0-9]/.test(pw)) cs += SETS.sym + [...new Set(pw.replace(/[A-Za-z0-9]/g, ''))].filter(c => !SETS.sym.includes(c)).join(''); return cs; };
    const combos = pw => { const C = charset(pw).length; let t = 0; for (let l = 1; l <= pw.length; l++) t += Math.pow(C, l); return t; };
    const estimate = pw => LIST.includes(pw) ? 1e-6 : combos(pw) / 2 / HACKER_SPEED; // seconds for a hacker super-computer
    const LEVELS = [
      { max: 1, e: '🐣', l: 'SUPER WEAK', c: '#ff3b5c' }, { max: 86400, e: '🐱', l: 'WEAK', c: '#ff8a3d' },
      { max: 3.15e7 * 100, e: '🐶', l: 'OKAY', c: '#ffd23d' }, { max: 3.15e7 * 1e6, e: '🦁', l: 'STRONG', c: '#9dff3d' }, { max: Infinity, e: '🐉', l: 'DRAGON STRONG', c: '#39ff88' },
    ];
    const level = s => LEVELS.find(L => s < L.max);
    const mask = pw => pw.length <= 2 ? '•'.repeat(pw.length) : pw.slice(0, 2) + '•'.repeat(Math.min(pw.length - 2, 14));

    el.innerHTML = `<div class="hl">
      <canvas class="hl-matrix" id="mx"></canvas>
      <div class="hl-grid">
        <section class="hl-term">
          <div class="term-bar"><i></i><i></i><i></i><span>hacker-robot@cloud: ~/crack</span></div>
          <div class="term-body">
            <div class="hl-warn">⚠ PRETEND PASSWORDS ONLY — never type a real one</div>
            <label class="hl-label">▸ TARGET PASSWORD</label>
            <div class="pw-row"><input id="pw" autocomplete="off" spellcheck="false" maxlength="40" placeholder="type here…"><button id="go">ATTACK ▶</button></div>
            <div class="hl-strength"><span id="sE">🥚</span><div class="hl-sbar"><div id="sB"></div></div><b id="sL">—</b></div>
            <div class="hl-phase" id="phase">SYSTEM READY. Waiting for a target…</div>
            <div class="hl-guess" id="guess">_</div>
            <div class="hl-stats">
              <div><small>GUESSES</small><b id="sN">0</b></div>
              <div><small>TIME</small><b id="sT">0.0s</b></div>
              <div><small>SPEED</small><b id="sS">—</b></div>
            </div>
            <div class="hl-prog"><div id="prog"></div></div>
            <div class="hl-log" id="log"></div>
          </div>
        </section>
        <aside class="hl-board">
          <h3>🏆 STRONGEST PASSWORDS TODAY</h3>
          <ol id="board"></ol>
          <button class="hl-small" id="clear">clear board</button>
        </aside>
      </div>
      <div class="hl-verdict" id="verdict" hidden></div>
    </div>`;

    // ---- matrix rain ----
    const mx = $('#mx', el), mg = mx.getContext('2d'); let mode = 'idle';
    const glyphs = 'アカサタナハマヤラワ0123456789ABCDEF#$%&@*';
    let cols = [];
    const resize = () => { mx.width = el.clientWidth; mx.height = el.clientHeight || 600; cols = Array.from({ length: Math.ceil(mx.width / 18) }, () => rand(-40, 0)); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(el); onLeave(() => ro.disconnect());
    loop(() => {
      mg.fillStyle = 'rgba(2,8,5,.14)'; mg.fillRect(0, 0, mx.width, mx.height);
      mg.font = '16px Consolas, monospace';
      const fast = mode === 'attack' ? 1.6 : 0.5;
      mg.fillStyle = mode === 'cracked' ? '#ff3b5c' : mode === 'safe' ? '#39ff88' : '#1fdc6a';
      cols.forEach((y, i) => { mg.fillText(pick([...glyphs]), i * 18, y * 18); cols[i] = y * 18 > mx.height && Math.random() > 0.97 ? 0 : y + fast * (0.5 + Math.random() * 0.5); });
    });

    // ---- board ----
    const loadBoard = () => store.get('hackboard', []);
    function drawBoard() {
      const b = loadBoard().sort((a, c) => c.secs - a.secs).slice(0, 8);
      $('#board', el).innerHTML = b.length ? b.map((r, i) => { const L = level(r.secs); return `<li class="${r.cracked ? 'cracked' : 'safe'}"><span class="rk">${i === 0 && !r.cracked ? '👑' : i + 1}</span><span class="bm">${esc(r.mask)}</span><span class="bl" style="color:${L.c}">${L.e} ${r.cracked ? 'CRACKED' : fmt(r.secs)}</span></li>`; }).join('') : '<li class="empty">No passwords yet — ask the room!</li>';
    }
    $('#clear', el).onclick = () => { store.set('hackboard', []); drawBoard(); };
    drawBoard();

    // ---- live strength while typing ----
    const pwIn = $('#pw', el);
    pwIn.addEventListener('input', () => {
      Sfx.tone(rand(900, 1300), 0.02, 'square', 0.03);
      const pw = pwIn.value; if (!pw) { $('#sE', el).textContent = '🥚'; $('#sL', el).textContent = '—'; $('#sB', el).style.width = '0'; return; }
      const s = estimate(pw), i = LEVELS.indexOf(level(s)), L = LEVELS[i];
      $('#sE', el).textContent = L.e; $('#sL', el).textContent = L.l; $('#sL', el).style.color = L.c;
      $('#sB', el).style.width = (i + 1) * 20 + '%'; $('#sB', el).style.background = L.c; step(0);
    });

    const log = (s, cls = '') => { const l = $('#log', el); l.insertAdjacentHTML('beforeend', `<div class="${cls}">${s}</div>`); while (l.children.length > 6) l.firstChild.remove(); };
    const show = (id, v) => $('#' + id, el).innerHTML = v;
    let running = false, stopFlag = false;

    function verdict(ok, title, lines) {
      const v = $('#verdict', el); v.hidden = false; v.className = 'hl-verdict ' + (ok ? 'cracked' : 'safe');
      v.innerHTML = `<div class="vd-in"><div class="vd-title" data-t="${title}">${title}</div>${lines}<small>click anywhere to continue</small></div>`;
      v.onclick = () => { v.hidden = true; mode = 'idle'; pwIn.value = ''; pwIn.dispatchEvent(new Event('input')); pwIn.focus(); };
    }

    async function attack() {
      const pw = pwIn.value;
      if (!pw) { pwIn.focus(); return; }
      if (running) { stopFlag = true; return; }
      running = true; stopFlag = false; mode = 'attack'; const tok = pageToken;
      $('#go', el).textContent = 'STOP ■'; $('.hl', el).classList.add('attacking');
      show('log', ''); show('sN', '0'); show('sS', '—'); $('#prog', el).style.width = '0%';
      const t0 = performance.now(); let n = 0;
      const finish = (cracked, secsReal) => {
        running = false; $('#go', el).textContent = 'ATTACK ▶'; $('.hl', el).classList.remove('attacking');
        mode = cracked ? 'cracked' : 'safe';
        const rec = { mask: mask(pw), secs: cracked ? secsReal / 1e6 : estimate(pw), cracked };
        const b = loadBoard(); b.push(rec); store.set('hackboard', b.slice(-40)); drawBoard();
        step(3); done();
      };
      log('$ ./crack --target ••••••');
      log('[1/2] loading list of famous passwords… ' + LIST.length.toLocaleString() + ' entries', 'dim');
      step(1); show('phase', '📖 STEP 1 · trying the famous-passwords list…');
      for (let i = 0; i < LIST.length; i++) {
        n++;
        if (LIST[i] === pw) {
          const secs = (performance.now() - t0) / 1000;
          show('guess', esc(pw)); show('sN', n.toLocaleString()); show('sT', secs.toFixed(2) + 's'); $('#prog', el).style.width = '100%';
          log(`MATCH FOUND on the famous list (entry #${n})`, 'bad'); Sfx.alarm(); finish(true, secs);
          return verdict(true, 'ACCESS GRANTED', `<p>💥 Cracked after only <b>${n.toLocaleString()}</b> guess${n === 1 ? '' : 'es'}!</p><p>It’s on the hacker’s list of famous passwords — every hacker tries these first.</p>`);
        }
        // sweep the list in about 2 seconds so the audience can watch it
        if (i + 1 >= Math.min(LIST.length, (performance.now() - t0) / 2000 * LIST.length + 20)) {
          show('guess', esc(LIST[i])); show('sN', n.toLocaleString()); show('sT', ((performance.now() - t0) / 1000).toFixed(1) + 's');
          $('#prog', el).style.width = (i / LIST.length * 100) + '%';
          Sfx.tone(1400, 0.015, 'square', 0.015);
          await new Promise(r => setTimeout(r, 30)); if (stopFlag || tok !== pageToken) { running = false; mode = 'idle'; $('#go', el).textContent = 'ATTACK ▶'; $('.hl', el).classList.remove('attacking'); return; }
        }
      }
      log('not on the list. switching to BRUTE FORCE…', 'warn');
      const cs = charset(pw), C = cs.length, L = pw.length, total = combos(pw);
      log(`[2/2] ${C} possible characters × ${L} letters long`, 'dim');
      step(2); show('phase', `🔢 STEP 2 · trying EVERY combination of ${C} characters…`);
      const tb = performance.now(); let bn = 0, len = 1, idx = [0]; const LIMIT = 9000; let lastBeep = 0;
      while (true) {
        const end = performance.now() + 28;
        while (performance.now() < end) {
          for (let k = 0; k < 4000; k++) {
            let s = ''; for (let j = 0; j < len; j++) s += cs[idx[j]];
            bn++;
            if (s === pw) {
              const secs = (performance.now() - t0) / 1000;
              show('guess', esc(s)); show('sN', (n + bn).toLocaleString()); show('sT', secs.toFixed(1) + 's'); $('#prog', el).style.width = '100%';
              log(`MATCH FOUND after ${(n + bn).toLocaleString()} guesses`, 'bad'); Sfx.alarm(); finish(true, secs);
              return verdict(true, 'ACCESS GRANTED', `<p>💥 Cracked in <b>${secs.toFixed(1)} seconds</b> after <b>${(n + bn).toLocaleString()}</b> guesses.</p><p>Short passwords are easy — the robot just tries them all!</p>`);
            }
            let j = len - 1; while (j >= 0 && ++idx[j] === C) { idx[j] = 0; j--; }
            if (j < 0) { len++; idx = Array(len).fill(0); log(`trying all ${len}-letter combinations…`, 'dim'); }
          }
        }
        const el2 = performance.now() - tb, rate = bn / (el2 / 1000);
        let s = ''; for (let j = 0; j < len; j++) s += cs[idx[j]];
        show('guess', esc(s)); show('sN', (n + bn).toLocaleString()); show('sT', ((performance.now() - t0) / 1000).toFixed(1) + 's'); show('sS', (rate / 1e6).toFixed(1) + 'M/s');
        $('#prog', el).style.width = clamp(Math.log10(bn + 1) / Math.log10(total + 1) * 100, 0, 99) + '%';
        if (performance.now() - lastBeep > 120) { Sfx.tone(rand(600, 1600), 0.02, 'square', 0.02); lastBeep = performance.now(); }
        await new Promise(r => requestAnimationFrame(r));
        if (tok !== pageToken) { running = false; return; }
        if (stopFlag || el2 > LIMIT) {
          const left = Math.max(0, total - bn), digits = Math.floor(Math.log10(total)) + 1;
          log('ATTACK FAILED. Giving up.', 'good'); Sfx.good(); finish(false);
          return verdict(false, 'ACCESS DENIED', `<p>🛡️ The robot gave up! There are <b>${total < 1e15 ? Math.round(total).toLocaleString() : 'a ' + digits + '-digit number of'}</b> possible combinations.</p>
            <p>This laptop would need: <b>${fmt(left / rate)}</b></p><p>A hacker’s super-computer would need: <b>${fmt(left / HACKER_SPEED)}</b></p>`);
        }
      }
    }
    $('#go', el).onclick = attack;
    pwIn.addEventListener('keydown', e => { if (e.key === 'Enter') attack(); });
    onLeave(() => { stopFlag = true; });
    pwIn.focus();
  },
});
