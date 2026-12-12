// ================= LIVE DEMO 2 — Robot Recycler (Giving the Planet Superpowers) =================
// Real object detection (COCO-SSD / SSDLite MobileNet v2, TensorFlow.js) running on the laptop camera.
const AI_VENDOR = 'vendor/';
function loadScriptOnce(src) {
  window.__scripts = window.__scripts || {};
  return window.__scripts[src] = window.__scripts[src] || new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete window.__scripts[src]; bad(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
}
function loadDetector(onStatus) {
  if (window.__detector) return window.__detector;
  return window.__detector = (async () => {
    onStatus('Loading the AI engine…', 10);
    await loadScriptOnce(AI_VENDOR + 'tf.min.js');
    await loadScriptOnce(AI_VENDOR + 'coco-ssd.min.js');
    let modelUrl;
    if (location.protocol === 'file:') {
      onStatus('Loading the AI brain (18 MB)…', 35);
      await loadScriptOnce(AI_VENDOR + 'ssdlite-model.js');
      const M = window.SSDLITE_MODEL, bin = atob(M.weights), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      modelUrl = tf.io.fromMemory({ modelTopology: M.topology, weightSpecs: M.specs, weightData: buf.buffer, format: M.format, generatedBy: M.generatedBy, convertedBy: M.convertedBy, signature: M.signature, userDefinedMetadata: M.userDefinedMetadata });
      M.weights = null;
    } else { onStatus('Loading the AI brain (18 MB)…', 35); modelUrl = AI_VENDOR + 'ssdlite/model.json'; }
    onStatus('Waking up the AI brain…', 75);
    const model = await cocoSsd.load({ base: 'lite_mobilenet_v2', modelUrl });
    onStatus('AI ready!', 100);
    return model;
  })().catch(e => { window.__detector = null; throw e; });
}

mission({
  id: 'live-recycle', talk: 'superpowers', live: true, emoji: '🤖', title: 'Robot Recycler', short: 'A real AI looks through the camera and sorts rubbish into the right bin',
  slide: 'Slides 4–6',
  goal: 'A REAL AI is looking through this laptop’s camera. Hold things up — it finds them, names them, and sorts them into the right recycling bin. Can you trick it?',
  steps: [['📷', 'Camera sees'], ['🔲', 'AI finds objects'], ['🏷️', 'AI names them'], ['♻️', 'Robot sorts them']],
  tip: 'Before the session bring props: a <b>plastic bottle</b>, a <b>cup</b>, a <b>banana</b> or <b>apple</b>, an old <b>phone</b>, a <b>book</b>. Press <b>Turn on camera</b>. Hold one thing up at a time, about 1 m from the camera, with light on it. When the AI is sure for a moment, it throws the item into its bin. Fun moments: stand in front of it (“That’s a human — humans don’t go in the bin!”), then challenge kids to <b>trick it</b> — hide half the bottle, hold it upside down, hold it too close. Explain: it learned from <b>over 100,000 photos</b>, and real recycling plants use cameras like this to sort rubbish super fast.<br><b>No camera?</b> Click the <b>sample photos</b> under the camera. Save the two <b>🤔 tricky</b> ones for last: the AI calls a plastic bottle a <i>remote control</i> and a milk bottle a <i>vase</i> — ask the kids why it got confused (it only knows what it was shown in training!).',
  fact: 'Recycling robots with AI cameras can pick about 70 items out of rubbish every minute — and they never get tired or bored!',
  source: 'AMP Robotics; this demo’s AI: COCO-SSD, Google TensorFlow',
  render(el, done, step) {
    const BINS = [
      { id: 'plastic', e: '♻️', n: 'Plastic & glass', c: '#38bdf8' },
      { id: 'compost', e: '🍌', n: 'Compost (food)', c: '#a3e635' },
      { id: 'paper', e: '📄', n: 'Paper', c: '#facc15' },
      { id: 'ewaste', e: '🔋', n: 'E-waste', c: '#f472b6' },
    ];
    const SORT = {
      bottle: ['plastic', '🍼', 'bottle'], cup: ['plastic', '🥤', 'cup'], 'wine glass': ['plastic', '🍷', 'glass'], fork: ['plastic', '🍴', 'fork'], spoon: ['plastic', '🥄', 'spoon'], knife: ['plastic', '🔪', 'knife'], bowl: ['plastic', '🥣', 'bowl'], vase: ['plastic', '🏺', 'vase'],
      banana: ['compost', '🍌', 'banana'], apple: ['compost', '🍎', 'apple'], orange: ['compost', '🍊', 'orange'], broccoli: ['compost', '🥦', 'broccoli'], carrot: ['compost', '🥕', 'carrot'], sandwich: ['compost', '🥪', 'sandwich'], pizza: ['compost', '🍕', 'pizza'], donut: ['compost', '🍩', 'donut'], cake: ['compost', '🍰', 'cake'], 'hot dog': ['compost', '🌭', 'hot dog'], 'potted plant': ['compost', '🪴', 'plant'],
      book: ['paper', '📘', 'book'],
      'cell phone': ['ewaste', '📱', 'phone'], laptop: ['ewaste', '💻', 'laptop'], keyboard: ['ewaste', '⌨️', 'keyboard'], mouse: ['ewaste', '🖱️', 'mouse'], remote: ['ewaste', '🎮', 'remote'], tv: ['ewaste', '📺', 'screen'], clock: ['ewaste', '⏰', 'clock'], 'hair drier': ['ewaste', '💨', 'hair dryer'], microwave: ['ewaste', '📦', 'microwave'],
    };
    const FUN = { person: ['🧒', 'human', 'That’s a human — humans don’t go in the bin! 😄'], cat: ['🐱', 'cat', 'A cat! Not rubbish!'], dog: ['🐶', 'dog', 'A dog! Not rubbish!'], teddy: ['🧸', 'teddy bear', 'A teddy bear — give it to a friend!'], 'teddy bear': ['🧸', 'teddy bear', 'A teddy bear — give it to a friend instead!'], chair: ['🪑', 'chair', 'A chair — too big for my bins!'], backpack: ['🎒', 'backpack', 'A backpack — keep using it!'], scissors: ['✂️', 'scissors', 'Scissors — careful!'], umbrella: ['☂️', 'umbrella', 'An umbrella!'], 'sports ball': ['⚽', 'ball', 'A ball — let’s play, not throw away!'] };
    const name = c => SORT[c] ? SORT[c][2] : FUN[c] ? FUN[c][1] : c;
    const icon = c => (SORT[c] || FUN[c] || ['', '❔'])[SORT[c] ? 1 : 0] || '❔';

    el.innerHTML = `<div class="rr">
      <div class="rr-grid">
        <section class="rr-cam">
          <div class="rr-hud"><span class="chip" id="camChip">camera off</span><span id="fps">— looks/sec</span><span class="rr-knows">knows 80 kinds of objects</span></div>
          <div class="rr-view" id="view">
            <video id="vid" playsinline muted></video>
            <canvas id="cv" width="960" height="540"></canvas>
            <div class="rr-scan"></div>
            <div class="rr-start" id="start">
              <div class="rr-logo">🤖</div>
              <div class="rr-load"><div id="ldBar"></div></div>
              <div id="ldTxt">Waking up the AI brain…</div>
              <div class="rr-btns"><button class="fg-btn big" id="camBtn" disabled>📷 Turn on camera</button>
              <label class="fg-btn ghost" id="photoLbl">📁 Use a photo<input type="file" accept="image/*" id="photo" hidden></label></div>
            </div>
          </div>
          <div class="rr-say" id="say">Hold something up to the camera!</div>
          <div class="rr-thumbs-head">🖼️ Sample photos <small>(photos from Wikimedia Commons — hover for credit)</small></div>
          <div class="rr-thumbs" id="thumbs">loading…</div>
        </section>
        <aside class="rr-side">
          <div class="rr-bins">${BINS.map(b => `<div class="rr-bin" id="bin-${b.id}" style="--bc:${b.c}"><span class="be">${b.e}</span><b>${b.n}</b><span class="bn" id="bn-${b.id}">0</span><div class="bin-items" id="bi-${b.id}"></div></div>`).join('')}</div>
          <div class="rr-seen"><h3>👁️ AI SEES RIGHT NOW</h3><ul id="seen"><li class="empty">nothing yet…</li></ul></div>
          <div class="rr-ctrl"><button class="fg-btn ghost" id="camBack">📷 Camera</button><button class="fg-btn ghost" id="pause" disabled>⏸ Freeze</button><button class="fg-btn ghost" id="mirror">↔ Mirror</button><button class="fg-btn ghost" id="empty">🗑️ Empty bins</button></div>
        </aside>
      </div>
      <div class="rr-total">♻️ Sorted today: <b id="total">0</b></div>
    </div>`;

    const vid = $('#vid', el), cv = $('#cv', el), g = cv.getContext('2d'), say = $('#say', el);
    let model = null, stream = null, photo = null, paused = false, mirror = true, alive = true;
    const counts = store.get('bins', { plastic: 0, compost: 0, paper: 0, ewaste: 0 });
    const drawCounts = () => { BINS.forEach(b => $('#bn-' + b.id, el).textContent = counts[b.id]); $('#total', el).textContent = Object.values(counts).reduce((a, b) => a + b, 0); };
    drawCounts();
    onLeave(() => { alive = false; stream && stream.getTracks().forEach(t => t.stop()); });

    loadDetector((t, p) => { if (!alive) return; $('#ldTxt', el).textContent = t; $('#ldBar', el).style.width = p + '%'; })
      .then(m => { if (!alive) return; model = m; $('#camBtn', el).disabled = false; $('#ldTxt', el).textContent = '✅ AI ready — turn on the camera'; step(-1); Sfx.good(); })
      .catch(e => { $('#ldTxt', el).textContent = '⚠️ ' + e.message; });

    const startCam = async () => {
      try {
        if (!stream) stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false });
        vid.srcObject = stream; await vid.play(); photo = null; paused = false; $('#pause', el).textContent = '⏸ Freeze';
        $('#start', el).hidden = true; $('#camChip', el).textContent = '● LIVE'; $('#camChip', el).classList.add('on');
        $('#pause', el).disabled = false; $$('.rr-thumb', el).forEach(t => t.classList.remove('on'));
        say.textContent = 'Hold something up to the camera!'; step(0); run();
      } catch (e) { $('#ldTxt', el).textContent = '📷 Camera blocked or missing — use the sample photos instead.'; say.textContent = '📷 No camera — click a sample photo below!'; }
    };
    $('#camBtn', el).onclick = startCam;
    $('#camBack', el).onclick = startCam;
    function showPhoto(src, btn) {
      const img = new Image();
      img.onload = () => {
        photo = img; $('#start', el).hidden = true; $('#camChip', el).textContent = '🖼️ PHOTO'; $('#camChip', el).classList.remove('on'); $('#pause', el).disabled = true;
        $$('.rr-thumb', el).forEach(t => t.classList.toggle('on', t === btn));
        say.textContent = '🔍 The AI is looking…'; step(1);
        if (model) run(); else say.textContent = 'Wait — the AI is still waking up…';
      };
      img.src = src;
    }
    $('#photo', el).onchange = e => { const f = e.target.files[0]; if (f) showPhoto(URL.createObjectURL(f)); e.target.value = ''; };
    loadScriptOnce(AI_VENDOR + 'recycle-samples.js').then(() => {
      if (!alive) return;
      $('#thumbs', el).innerHTML = window.RECYCLE_SAMPLES.map((s, i) => `<button class="rr-thumb" data-i="${i}" title="${esc(s.credit)}"><img src="${s.src}" alt=""><span>${s.label}</span></button>`).join('');
      $$('.rr-thumb', el).forEach(b => b.onclick = () => showPhoto(window.RECYCLE_SAMPLES[b.dataset.i].src, b));
    }).catch(() => { $('#thumbs', el).textContent = 'Sample photos missing.'; });
    $('#pause', el).onclick = () => { paused = !paused; $('#pause', el).textContent = paused ? '▶ Continue' : '⏸ Freeze'; paused ? vid.pause() : vid.play(); };
    $('#mirror', el).onclick = () => { mirror = !mirror; };
    $('#empty', el).onclick = () => { Object.keys(counts).forEach(k => counts[k] = 0); store.set('bins', counts); drawCounts(); BINS.forEach(b => $('#bi-' + b.id, el).innerHTML = ''); Sfx.click(); };

    // ----- sorting logic: an item must be seen confidently for a moment before it is sorted -----
    const streak = {}, cooldown = {}; let sayUntil = 0;
    function sortItem(cls, box) {
      const [bin, em, nm] = SORT[cls], b = BINS.find(x => x.id === bin);
      cooldown[cls] = performance.now() + 5000; sayUntil = performance.now() + 3000; counts[bin]++; store.set('bins', counts); drawCounts();
      step(3); done(); Sfx.good();
      say.innerHTML = `${em} <b>${nm}</b> → ${b.e} <b style="color:${b.c}">${b.n}</b> bin!`;
      // flying item from the box to the bin
      const vr = cv.getBoundingClientRect(), br = $('#bin-' + bin, el).getBoundingClientRect(), sx = vr.width / cv.width, sy = vr.height / cv.height;
      const fly = document.createElement('div'); fly.className = 'rr-fly'; fly.textContent = em;
      const x0 = vr.left + (box[0] + box[2] / 2) * sx, y0 = vr.top + (box[1] + box[3] / 2) * sy;
      fly.style.left = x0 + 'px'; fly.style.top = y0 + 'px'; document.body.appendChild(fly);
      requestAnimationFrame(() => { fly.style.transform = `translate(${br.left + br.width / 2 - x0}px, ${br.top + br.height / 2 - y0}px) scale(.5) rotate(540deg)`; fly.style.opacity = '.2'; });
      later(() => { fly.remove(); const bb = $('#bin-' + bin, el); bb.classList.remove('hit'); void bb.offsetWidth; bb.classList.add('hit'); const it = $('#bi-' + bin, el); it.insertAdjacentHTML('beforeend', `<span>${em}</span>`); while (it.children.length > 8) it.firstChild.remove(); }, 750);
      onLeave(() => fly.remove());
    }

    let frames = 0, lastFps = performance.now(), running = false;
    async function run() {
      if (running) return; running = true;
      while (alive) {
        const src = photo || vid;
        const W = photo ? photo.naturalWidth : vid.videoWidth, H = photo ? photo.naturalHeight : vid.videoHeight;
        if (!W) { await sleep(100); continue; }
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        if (paused && !photo) { await sleep(100); continue; }
        const preds = await model.detect(src, 12, 0.4);
        if (!alive) return;
        const flip = mirror && !photo;
        g.save(); if (flip) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(src, 0, 0, W, H); g.restore();
        const now = performance.now(), lw = Math.max(3, W / 250), fs = Math.max(18, W / 40);
        preds.forEach(p => { if (flip) p.bbox[0] = W - p.bbox[0] - p.bbox[2]; });
        preds.forEach(p => {
          const [x, y, w, h] = p.bbox, s = SORT[p.class], fun = FUN[p.class];
          const col = s ? BINS.find(b => b.id === s[0]).c : fun ? '#c084fc' : '#94a3b8';
          // corner brackets
          g.strokeStyle = col; g.lineWidth = lw; g.shadowColor = col; g.shadowBlur = 16; const k = Math.min(w, h) * 0.22;
          [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([cx, cy, dx, dy]) => { g.beginPath(); g.moveTo(cx + k * dx, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + k * dy); g.stroke(); });
          g.shadowBlur = 0; g.globalAlpha = 0.12; g.fillStyle = col; g.fillRect(x, y, w, h); g.globalAlpha = 1;
          // label
          const st = streak[p.class] || 0, label = `${icon(p.class)} ${name(p.class)}  ${Math.round(p.score * 100)}%`;
          g.font = `900 ${fs}px Segoe UI, sans-serif`; const tw = g.measureText(label).width + fs;
          const ly = y > fs * 1.6 ? y - fs * 1.5 : y + 4;
          g.fillStyle = col; g.fillRect(x, ly, tw, fs * 1.45); g.fillStyle = '#04120b'; g.fillText(label, x + fs / 2, ly + fs * 1.1);
          if (s && st > 0 && !(cooldown[p.class] > now)) { g.fillStyle = '#ffffff'; g.fillRect(x, y + h - lw * 2, w * Math.min(1, st / 6), lw * 2); } // "getting sure…" bar
        });
        // HUD list
        $('#seen', el).innerHTML = preds.length ? preds.slice(0, 6).map(p => { const s = SORT[p.class]; const b = s && BINS.find(x => x.id === s[0]); return `<li><span class="se">${icon(p.class)}</span><b>${name(p.class)}</b><span class="sb"><i style="width:${p.score * 100}%;background:${b ? b.c : '#c084fc'}"></i></span><small>${b ? b.e : FUN[p.class] ? '🚫' : '❔'}</small></li>`; }).join('') : '<li class="empty">nothing yet…</li>';
        if (preds.length) step(2); else step(0);
        // streaks & sorting
        const seenNow = new Set(preds.filter(p => p.score > 0.55).map(p => p.class));
        Object.keys(streak).forEach(c => { if (!seenNow.has(c)) streak[c] = 0; });
        seenNow.forEach(c => streak[c] = (streak[c] || 0) + 1);
        const funP = preds.find(p => FUN[p.class] && p.score > 0.6);
        let sorted = false;
        for (const p of preds) if (SORT[p.class] && streak[p.class] >= 6 && !(cooldown[p.class] > now) && !photo) { sortItem(p.class, p.bbox); sorted = true; break; }
        if (photo && !photo.done) { photo.done = true; preds.filter(p => SORT[p.class] && p.score > 0.5).slice(0, 4).forEach((p, i) => { const mine = photo; later(() => { if (photo !== mine) return; cooldown[p.class] = 0; sortItem(p.class, p.bbox); }, i * 900); }); if (!preds.length) say.textContent = 'Hmm… I don’t recognise anything in this picture.'; }
        if (!sorted && funP && !(cooldown['fun-' + funP.class] > now) && now > sayUntil) { say.textContent = FUN[funP.class][0] + ' ' + FUN[funP.class][2]; cooldown['fun-' + funP.class] = now + 6000; }
        frames++; if (now - lastFps > 1000) { $('#fps', el).textContent = Math.round(frames * 1000 / (now - lastFps)) + ' looks/sec'; frames = 0; lastFps = now; }
        if (photo) { running = false; return; }
        await new Promise(r => requestAnimationFrame(r));
      }
    }
  },
});
