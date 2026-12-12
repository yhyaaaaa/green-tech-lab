// ================= Green Tech Lab — presenter demos (core) =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const sleep = ms => new Promise(r => later(r, ms));

const TALKS = {
  bodyguards: { title: "Earth's Bodyguards", sub: 'How the cloud and cybersecurity protect our planet', emoji: '🛡️' },
  superpowers: { title: 'Giving the Planet Superpowers', sub: 'How AI helps Earth see, hear, smell and think', emoji: '⚡' },
};
const MISSIONS = [];
function mission(m) { MISSIONS.push(m); }

const store = {
  get(k, d) { try { const v = localStorage.getItem('gtl-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('gtl-' + k, JSON.stringify(v)); } catch (e) { } },
};

// ---------- page lifecycle helpers ----------
let cleanups = [];
let pageToken = 0; // changes on every navigation, so async demos can stop
function onLeave(fn) { cleanups.push(fn); }
function every(fn, ms) { const id = setInterval(fn, ms); onLeave(() => clearInterval(id)); return id; }
function later(fn, ms) { const id = setTimeout(fn, ms); onLeave(() => clearTimeout(id)); return id; }
function loop(fn) {
  let alive = true, last = performance.now();
  function f(t) { if (!alive) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (fn(dt, t) === false) { alive = false; return; } requestAnimationFrame(f); }
  requestAnimationFrame(f);
  const stop = () => { alive = false; };
  onLeave(stop);
  return stop;
}

// ---------- sound ----------
const Sfx = {
  ctx: null, out: null, on: store.get('sound', true),
  get() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      this.ctx = new C(); this.out = this.ctx.createGain();
      this.out.gain.value = this.on ? 1 : 0; this.out.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  toggle() { this.on = !this.on; store.set('sound', this.on); if (this.out) this.out.gain.value = this.on ? 1 : 0; $('#soundBtn').textContent = this.on ? '🔊' : '🔇'; },
  tone(f, d = 0.15, type = 'sine', vol = 0.2, when = 0, slideTo) {
    const c = this.get(), t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + d + 0.05);
  },
  click() { this.tone(660, 0.06, 'triangle', 0.15); },
  good() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.22, i * 0.08)); },
  bad() { this.tone(240, 0.3, 'sawtooth', 0.1, 0, 120); },
  alarm() { for (let i = 0; i < 4; i++) this.tone(i % 2 ? 660 : 880, 0.18, 'square', 0.08, i * 0.2); },
  buzz() { for (let i = 0; i < 3; i++) this.tone(170, 0.12, 'square', 0.06, i * 0.18); },
  noiseBuf: null,
  noise() {
    const c = this.get();
    if (!this.noiseBuf) { const len = c.sampleRate * 2; this.noiseBuf = c.createBuffer(1, len, c.sampleRate); const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    return this.noiseBuf;
  },
};

function toast(msg) {
  $$('.toast').forEach(o => o.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2400); setTimeout(() => t.remove(), 2900);
}

// ---------- router ----------
function route() {
  cleanups.forEach(f => { try { f(); } catch (e) { } }); cleanups = []; pageToken++;
  $$('.overlay,.toast').forEach(o => o.remove());
  const h = location.hash.replace(/^#\/?/, '');
  const app = $('#app'); app.innerHTML = ''; window.scrollTo(0, 0);
  const m = MISSIONS.find(x => x.id === h);
  document.body.classList.add('live');
  document.body.dataset.live = m && m.live ? m.id : '';
  if (m) renderMission(app, m); else renderHome(app);
}

function renderHome(app) {
  app.innerHTML = `
  <section class="hero">
    <div class="hero-earth">🌍</div>
    <div>
      <h1>Green Tech Lab</h1>
      <p>Two live demos — real technology, running right now.</p>
    </div>
  </section>
  <div class="live-cards">${MISSIONS.map((m, i) => `
    <a class="live-card ${m.id}" href="#/${m.id}">
      <span class="live-badge"><i></i>LIVE DEMO ${i + 1}</span>
      <span class="lc-talk">${TALKS[m.talk].emoji} ${TALKS[m.talk].title}</span>
      <span class="lc-emoji">${m.emoji}</span>
      <b>${m.title}</b>
      <small>${m.short}</small>
      <span class="lc-go">Launch ▶</span>
    </a>`).join('')}</div>
  <p class="home-hint"><kbd>F</kbd> full screen · <kbd>→</kbd> next demo · <kbd>N</kbd> presenter notes · <kbd>Esc</kbd> back here</p>`;
}

function renderMission(app, m) {
  const t = TALKS[m.talk]; const list = MISSIONS; const idx = list.indexOf(m);
  const prev = list[idx - 1], next = list[idx + 1];
  app.innerHTML = `
  <div class="mission-head ${m.talk}">
    <a class="back" href="#/" title="All demos">🏠</a>
    <div class="mh-emoji">${m.emoji}</div>
    <div class="mh-text"><div class="tag">${m.live ? '<span class="live-badge"><i></i>LIVE</span> ' : ''}${t.emoji} ${t.title} · ${m.slide}</div><h1>${m.title}</h1><p class="goal">${m.goal}</p></div>
    <div class="mh-nav">
      ${prev ? `<a class="navbtn" href="#/${prev.id}" title="${prev.title}">◀</a>` : ''}
      ${next ? `<a class="navbtn" href="#/${next.id}" title="${next.title}">▶</a>` : ''}
    </div>
  </div>
  <div class="pipeline">${m.steps.map((s, i) => `${i ? '<span class="arrow">➜</span>' : ''}<div class="pstep" data-i="${i}"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div>
  <details class="notes" ${store.get('notes', false) ? 'open' : ''}><summary>🗣️ Presenter notes</summary><div>${m.tip}</div></details>
  <div class="stage ${m.id}"></div>
  <div class="fact"><span class="fact-icon">💡</span><div><b>Did you know?</b> ${m.fact}${m.source ? `<span class="src">Source: ${m.source}</span>` : ''}</div></div>`;
  $('.notes', app).addEventListener('toggle', e => store.set('notes', e.target.open));
  const stage = $('.stage', app);
  const step = n => $$('.pstep', app).forEach((p, i) => { p.classList.toggle('done', i < n); p.classList.toggle('active', i === n); });
  const done = () => { $$('.pstep', app).forEach(p => { p.classList.add('done'); p.classList.remove('active'); }); };
  step(-1);
  m.render(stage, done, step);
}

function toggleFS() { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }

document.addEventListener('DOMContentLoaded', () => {
  $('#soundBtn').textContent = Sfx.on ? '🔊' : '🔇';
  $('#soundBtn').onclick = () => Sfx.toggle();
  $('#fsBtn').onclick = toggleFS;
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === 'f' || e.key === 'F') toggleFS();
    if (e.key === 'n' || e.key === 'N') { const d = $('.notes'); if (d) d.open = !d.open; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const a = $$('.mh-nav .navbtn').find(b => b.textContent === (e.key === 'ArrowRight' ? '▶' : '◀')); if (a) location.hash = a.getAttribute('href'); }
    if (e.key === 'Escape') location.hash = '#/';
  });
  window.addEventListener('hashchange', route);
  route();
});
