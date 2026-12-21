// The water reacts to the pointer: a soft light under it, a real rippling wake behind it, a few bubbles, a splash on press.
// The ripples are a small wave simulation (a height map), lit from the top left and stretched over the screen.
// It sleeps whenever the water is flat. Tune the feel here.
const CALM = .972, SPEED = .23, PUSH = .55, SPLASH = 3.4, LIGHT = .5, STRONGEST = .42, CELLS = 70000;

export function makeWake(isStill, inSea) {
  const add = (tag, id) => { const e = document.createElement(tag); e.id = id; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e };
  const glow = add('div', 'glow'), wv = add('canvas', 'water'), cv = add('canvas', 'wake'), wc = wv.getContext('2d'), c = cv.getContext('2d');
  let W = 0, H = 0, k = 1, cell = 4, gw = 0, gh = 0, h, p, img;
  let on = false, last = 0, bank = 0, flat = true, px = null, py = 0, travel = 0, gx = 0, gy = 0, tx = 0, ty = 0, ga = 0, ta = 0, cost = 0;
  const bubs = [];
  const size = () => {
    if (innerWidth === W && Math.abs(innerHeight - H) < 120 && h) return; // phone address bars resize the page all the time
    k = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k;
    cell = Math.max(3, Math.sqrt(W * H / CELLS)); gw = Math.ceil(W / cell) + 2; gh = Math.ceil(H / cell) + 2; wv.width = gw; wv.height = gh;
    wv.style.width = gw * cell + 'px'; wv.style.height = gh * cell + 'px'; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    h = new Float32Array(gw * gh); p = new Float32Array(gw * gh); img = wc.createImageData(gw, gh); flat = true;
  };
  const wake = () => { if (!on) { on = true; last = performance.now(); bank = 0; requestAnimationFrame(tick) } };
  // press a smooth dent into the water. The raised rim keeps the level even, so no flat patch is left behind
  const dent = (x, y, rpx, f) => {
    const cx = x / cell + 1, cy = y / cell + 1, r = Math.max(1.6, rpx / cell), R = Math.ceil(r * 2.6);
    for (let j = Math.max(1, cy - R | 0); j <= Math.min(gh - 2, cy + R); j++) for (let i = Math.max(1, cx - R | 0); i <= Math.min(gw - 2, cx + R); i++) {
      const q = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r); h[j * gw + i] -= f * (1 - q) * Math.exp(-q);
    }
    flat = false;
  };
  const pale = y => document.documentElement.dataset.theme === 'light' && !inSea(y);
  const bubble = (x, y, s) => { if (bubs.length < 40) bubs.push({x, y, s, t: 0, v: 26 + Math.random() * 44, w: Math.random() * 6.3, life: 1 + Math.random() * .9, p: pale(y)}) };

  function move(x, y) {
    if (isStill()) return;
    if (px === null) { gx = x; gy = y }
    else {
      const d = Math.hypot(x - px, y - py), n = Math.min(14, Math.ceil(d / 9)); travel += d;
      for (let i = 1; i <= n; i++) dent(px + (x - px) * i / n, py + (y - py) * i / n, 11, PUSH * Math.min(1, d / 14) / Math.sqrt(n));
      if (travel > 130) { travel = 0; bubble(x + (Math.random() - .5) * 22, y + (Math.random() - .5) * 14, 2 + Math.random() * 4) }
    }
    px = x; py = y; tx = x; ty = y; ta = 1; wake();
  }
  function splash(x, y) {
    if (isStill()) return;
    if (px === null || ta === 0) { gx = x; gy = y } px = x; py = y; tx = x; ty = y; ta = 1;
    dent(x, y, 17, SPLASH);
    for (let i = 0; i < 7; i++) bubble(x + (Math.random() - .5) * 46, y + (Math.random() - .5) * 26, 2 + Math.random() * 5);
    wake();
  }
  const leave = () => { ta = 0; px = null; travel = 0 };

  function step() {
    let top = 0;
    for (let j = 1; j < gh - 1; j++) for (let i = j * gw + 1, e = i + gw - 2; i < e; i++) {
      const n = (2 * h[i] - p[i] + SPEED * (h[i - 1] + h[i + 1] + h[i - gw] + h[i + gw] - 4 * h[i])) * CALM; p[i] = n; if (n > top) top = n;
    }
    const t = h; h = p; p = t; return top;
  }
  function paint() {
    const d = img.data, light = document.documentElement.dataset.theme === 'light';
    for (let j = 1; j < gh - 1; j++) {
      const sea = !light || inSea(j * cell);
      for (let i = 1; i < gw - 1; i++) {
        const m = j * gw + i, o = m * 4, s = (h[m + 1] - h[m - 1]) * .6 + (h[m + gw] - h[m - gw]), a = Math.min(STRONGEST, Math.abs(s) * LIGHT);
        if (a < .012) { d[o + 3] = 0; continue }
        // lit side of a wave, then its shaded side. On the pale sections both are blues, since white would not show
        if (s > 0) { d[o] = sea ? 214 : 70; d[o + 1] = sea ? 246 : 180; d[o + 2] = sea ? 255 : 215; d[o + 3] = a * 255 }
        else { d[o] = sea ? 2 : 10; d[o + 1] = sea ? 34 : 94; d[o + 2] = sea ? 66 : 140; d[o + 3] = a * (sea ? 200 : 150) }
      }
    }
    wc.putImageData(img, 0, 0);
  }
  function tick(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)), t0 = performance.now(); last = now;
    gx += (tx - gx) * (1 - Math.exp(-dt * 9)); gy += (ty - gy) * (1 - Math.exp(-dt * 9)); ga += (ta - ga) * (1 - Math.exp(-dt * (ta ? 6 : 3)));
    glow.style.transform = `translate3d(${gx}px,${gy}px,0)`; glow.style.opacity = ga; glow.classList.toggle('pale', pale(gy));
    if (!flat) {
      bank = Math.min(bank + dt * 60, 2); let top = 1, ran = false; while (bank >= 1) { top = step(); bank--; ran = true }
      if (ran && top < .012) { h.fill(0); p.fill(0); flat = true; wc.clearRect(0, 0, gw, gh) } else if (ran) paint();
    }
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    for (let i = bubs.length; i--;) {
      const b = bubs[i]; b.t += dt; const u = b.t / b.life; if (u >= 1) { bubs.splice(i, 1); continue }
      b.y -= b.v * dt; const x = b.x + Math.sin(b.t * 5 + b.w) * 5, s = b.s * Math.min(1, u * 6), a = .75 * (1 - u), col = b.p ? '10,94,140' : '225,248,255';
      c.beginPath(); c.arc(x, b.y, s, 0, 6.2832); c.fillStyle = `rgba(${col},${a * .14})`; c.fill(); c.lineWidth = 1; c.strokeStyle = `rgba(${col},${a})`; c.stroke();
      c.beginPath(); c.arc(x - s * .32, b.y - s * .36, s * .24, 0, 6.2832); c.fillStyle = `rgba(${b.p ? col : '255,255,255'},${a})`; c.fill();
    }
    cost += (performance.now() - t0 - cost) * .05;
    if (!flat || bubs.length || Math.abs(ta - ga) > .01 || Math.hypot(tx - gx, ty - gy) > .5) requestAnimationFrame(tick);
    else { on = false; if (!ta) glow.style.opacity = 0 }
  }

  size(); addEventListener('resize', size);
  const o = {passive: true}, first = e => e.touches[0] || e.changedTouches[0];
  addEventListener('pointermove', e => e.pointerType !== 'touch' && move(e.clientX, e.clientY), o);
  addEventListener('pointerdown', e => e.pointerType !== 'touch' && !e.button && splash(e.clientX, e.clientY), o);
  document.documentElement.addEventListener('pointerleave', leave);
  // touch events, because pointer events stop as soon as the finger starts scrolling the page
  addEventListener('touchstart', e => { const t = first(e); splash(t.clientX, t.clientY) }, o);
  addEventListener('touchmove', e => { const t = first(e); move(t.clientX, t.clientY) }, o);
  addEventListener('touchend', leave, o); addEventListener('touchcancel', leave, o);
  return {asleep: () => !on, cost: () => cost, cells: () => gw * gh};
}
